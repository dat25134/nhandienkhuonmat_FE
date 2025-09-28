"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Camera } from "lucide-react"

declare global {
  interface Window {
    FaceMesh: any
    Camera: any
    drawingUtils: any
  }
}

interface Props {
  onCapture: (imageData: string) => void
  isCapturing?: boolean
  className?: string
  minIntervalMs?: number
  cooldownMs?: number
  absentFramesToReset?: number
  minEyeFrac?: number
  minFaceRatio?: number
}

export function CheckinCameraCapture({
  onCapture,
  isCapturing = false,
  className = "",
  minIntervalMs = 800,
  cooldownMs = 1200,
  absentFramesToReset = 20,
  minEyeFrac = 0.06,
  minFaceRatio = 0.035,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const overlayRef = useRef<HTMLCanvasElement>(null)
  const frameCanvasRef = useRef<HTMLCanvasElement>(null)

  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string>("Đang khởi tạo…")

  const meshRef = useRef<any>(null)
  const cameraRef = useRef<any>(null)
  const isMountedRef = useRef(false)

  // throttle/cooldown/signature
  const lastShotMsRef = useRef(0)
  const nextAllowedMsRef = useRef(0)
  const facePresentRef = useRef(false)
  const absentFramesRef = useRef(0)
  const hasSentForPresenceRef = useRef(false)
  const lastSignatureRef = useRef("")
  const lastSignatureMsRef = useRef(0)

  // motion detection for stability
  const lastNoseRef = useRef<{x: number, y: number} | null>(null)
  const stableFramesRef = useRef(0)
  const MOTION_THR = 0.02 // Motion threshold for checkin (less strict than training)
  const STABLE_FRAMES_REQUIRED = 8 // Frames needed for stability (faster than training)

  // helpers
  const captureFullFrame = (): string => {
    if (!videoRef.current) return ""
    const v = videoRef.current
    const w = v.videoWidth, h = v.videoHeight
    if (!w || !h) return ""
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    const ctx = c.getContext('2d')
    if (!ctx) return ""
    // Capture directly from video element, not from MediaPipe results
    ctx.drawImage(v, 0, 0, w, h)
    return c.toDataURL('image/png')
  }

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        setStream(mediaStream)
        setStatus('Camera đã bật')
      }
    } catch (e: any) {
      setError('Không mở được camera: ' + e?.message)
    }
  }, [])

  const onResults = useCallback((results: any) => {
    if (!isMountedRef.current || !overlayRef.current || !frameCanvasRef.current || !videoRef.current) return

    const overlay = overlayRef.current
    const frameCanvas = frameCanvasRef.current
    const video = videoRef.current
    const ctx = overlay.getContext('2d')
    const fctx = frameCanvas.getContext('2d')
    if (!ctx || !fctx) return

    const videoWidth = video.videoWidth || 640
    const videoHeight = video.videoHeight || 480
    const dpr = window.devicePixelRatio || 1
    overlay.width = overlay.clientWidth * dpr
    overlay.height = overlay.clientHeight * dpr
    frameCanvas.width = videoWidth
    frameCanvas.height = videoHeight

    // draw latest frame for potential capture
    fctx.clearRect(0, 0, frameCanvas.width, frameCanvas.height)
    fctx.drawImage(results.image, 0, 0, frameCanvas.width, frameCanvas.height)

    ctx.clearRect(0, 0, overlay.width, overlay.height)

    const landmarks = results.multiFaceLandmarks && results.multiFaceLandmarks[0]
    if (!landmarks) {
      if (facePresentRef.current) {
        absentFramesRef.current += 1
        if (absentFramesRef.current > absentFramesToReset) {
          facePresentRef.current = false
          hasSentForPresenceRef.current = false
          absentFramesRef.current = 0
        }
      }
      setStatus('Đang quét – vui lòng lại gần camera')
      return
    }

    // simple face box and readiness
    const xs = landmarks.map((p: any) => p.x)
    const ys = landmarks.map((p: any) => p.y)
    const minX = Math.min(...xs), maxX = Math.max(...xs)
    const minY = Math.min(...ys), maxY = Math.max(...ys)
    const box = { x: minX*videoWidth, y: minY*videoHeight, w: (maxX-minX)*videoWidth, h: (maxY-minY)*videoHeight }
    const faceRatio = (box.w*box.h)/(videoWidth*videoHeight)
    const eyeFrac = Math.abs((landmarks[263].x ?? 0) - (landmarks[33].x ?? 0))

    const qNow = eyeFrac >= minEyeFrac && faceRatio >= minFaceRatio // cho phép xa ~2m

    // Motion detection for stability
    const nose = landmarks[1] // Nose tip landmark
    const currentNose = { x: nose.x, y: nose.y }
    
    let isStable = false
    if (lastNoseRef.current) {
      const dx = Math.abs(currentNose.x - lastNoseRef.current.x)
      const dy = Math.abs(currentNose.y - lastNoseRef.current.y)
      const motion = Math.sqrt(dx * dx + dy * dy)
      
      if (motion < MOTION_THR) {
        stableFramesRef.current += 1
      } else {
        stableFramesRef.current = 0
      }
      
      isStable = stableFramesRef.current >= STABLE_FRAMES_REQUIRED
    } else {
      stableFramesRef.current = 0
    }
    
    lastNoseRef.current = currentNose

    // draw guidance rectangle mapped to overlay (cover behavior)
    const containerW = overlay.width
    const containerH = overlay.height
    const videoAspect = videoWidth / videoHeight
    const containerAspect = containerW / containerH
    let displayW: number, displayH: number, offsetX = 0, offsetY = 0
    if (videoAspect > containerAspect) {
      displayH = containerH
      displayW = displayH * videoAspect
      offsetX = (containerW - displayW) / 2
    } else {
      displayW = containerW
      displayH = displayW / videoAspect
      offsetY = (containerH - displayH) / 2
    }
    const scaleX = displayW / videoWidth
    const scaleY = displayH / videoHeight
    const drawBox = {
      x: Math.round(offsetX + box.x * scaleX),
      y: Math.round(offsetY + box.y * scaleY),
      w: Math.round(box.w * scaleX),
      h: Math.round(box.h * scaleY),
    }
    // Draw guidance rectangle with stability indicator
    ctx.lineWidth = 2
    if (qNow && isStable) {
      ctx.strokeStyle = 'rgba(34,197,94,0.95)' // Green - ready to capture
    } else if (qNow) {
      ctx.strokeStyle = 'rgba(59,130,246,0.95)' // Blue - good quality but not stable
    } else {
      ctx.strokeStyle = 'rgba(245,158,11,0.95)' // Orange - too far/small
    }
    ctx.strokeRect(drawBox.x, drawBox.y, drawBox.w, drawBox.h)
    const now = Date.now()

    if (qNow) {
      if (!facePresentRef.current) {
        facePresentRef.current = true
        hasSentForPresenceRef.current = false
        absentFramesRef.current = 0
      }

      // signature (x-center + eyeFrac)
      const cx = (box.x + box.w/2)/videoWidth
      const sig = `${Math.round(cx*100)/100}|${Math.round(eyeFrac*1000)/1000}`

      if (
        !isCapturing &&
        !hasSentForPresenceRef.current &&
        isStable && // Only capture when stable
        now - lastShotMsRef.current >= minIntervalMs &&
        now >= nextAllowedMsRef.current &&
        (sig !== lastSignatureRef.current || (now - lastSignatureMsRef.current) >= cooldownMs)
      ) {
        lastSignatureRef.current = sig
        lastSignatureMsRef.current = now
        lastShotMsRef.current = now
        hasSentForPresenceRef.current = true
        nextAllowedMsRef.current = now + cooldownMs
        const data = captureFullFrame()
        onCapture(data)
        setStatus('Đang quét – đã gửi ảnh nhận diện…')
      } else if (qNow && !isStable) {
        setStatus('Đang quét – giữ yên để chụp ảnh rõ nét')
      } else {
        setStatus('Đang quét – vui lòng lại gần camera')
      }
    } else {
      if (facePresentRef.current) {
        absentFramesRef.current += 1
        if (absentFramesRef.current > absentFramesToReset) {
          facePresentRef.current = false
          hasSentForPresenceRef.current = false
          absentFramesRef.current = 0
        }
      }
      setStatus('Đang quét – vui lòng lại gần camera')
    }
  }, [onCapture, isCapturing, minIntervalMs, cooldownMs, absentFramesToReset])

  const initFaceMesh = useCallback(async () => {
    if (!window.FaceMesh) return
    meshRef.current = new window.FaceMesh({ locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}` })
    meshRef.current.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.6, minTrackingConfidence: 0.6 })
    meshRef.current.onResults(onResults)
    if (videoRef.current) {
      cameraRef.current = new window.Camera(videoRef.current, {
        onFrame: async () => { await meshRef.current.send({ image: videoRef.current }) },
      })
      await cameraRef.current.start()
    }
  }, [onResults])

  useEffect(() => {
    isMountedRef.current = true
    const load = async () => {
      try {
        if (!window.FaceMesh) {
          const scripts = [
            'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js',
            'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js',
          ]
          for (const src of scripts) {
            const s = document.createElement('script')
            s.src = src; s.async = true
            document.head.appendChild(s)
            await new Promise((res, rej) => { s.onload = () => res(true); s.onerror = rej })
          }
        }
        await startCamera()
        await initFaceMesh()
        setStatus('Đang quét – vui lòng lại gần camera')
      } catch (e: any) {
        setError('Không khởi động nhận diện: ' + e?.message)
      }
    }
    load()
    return () => {
      isMountedRef.current = false
      if (stream) stream.getTracks().forEach(t => t.stop())
      try { cameraRef.current?.stop() } catch {}
      try { meshRef.current?.close?.() } catch {}
    }
  }, [])

  const getStatusColor = () => {
    if (error) return "destructive"
    if (status.includes('đã gửi')) return "default"
    if (status.includes('Camera')) return "secondary"
    return "outline"
  }

  return (
    <Card className={`p-6 ${className}`}>
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Badge variant={getStatusColor() as any}>{status}</Badge>
          </div>
        </div>

        <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '3/4' }}>
          {error ? (
            <div className="flex items-center justify-center h-full text-destructive">
              <div className="text-center">
                <Camera className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">{error}</p>
              </div>
            </div>
          ) : (
            <>
              <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover" />
              <canvas ref={overlayRef} className="absolute inset-0 w-full h-full pointer-events-none" />
              <canvas ref={frameCanvasRef} className="hidden" />
            </>
          )}
        </div>
      </div>
    </Card>
  )
}


