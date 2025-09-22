"use client"

import { useRef, useEffect, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Camera, RotateCcw, CheckCircle } from "lucide-react"

// Declare MediaPipe types
declare global {
  interface Window {
    FaceMesh: any
    Camera: any
    drawingUtils: any
  }
}

interface MediaPipeCameraCaptureProps {
  onCapture: (imageData: string, angle: "front" | "left" | "right") => void
  currentAngle: "front" | "left" | "right"
  isCapturing?: boolean
  className?: string
  showMesh?: boolean
  meshStyle?: "detailed" | "simple" | "ultra-smooth"
}

interface CapturedImages {
  front: string
  left: string
  right: string
}

export function MediaPipeCameraCapture({
  onCapture,
  currentAngle,
  isCapturing = false,
  className = "",
  showMesh = true,
  meshStyle = "ultra-smooth",
}: MediaPipeCameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const overlayRef = useRef<HTMLCanvasElement>(null)
  const frameCanvasRef = useRef<HTMLCanvasElement>(null)
  
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [isStreamActive, setIsStreamActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string>("Đang khởi tạo...")
  const [hint, setHint] = useState<string>("Nhìn TRỰC DIỆN & lại gần đến khi viền xanh → hệ thống tự chụp")
  const [capturedImages, setCapturedImages] = useState<CapturedImages>({
    front: "",
    left: "",
    right: ""
  })
  const [meshEnabled] = useState(showMesh)
  const [currentMeshStyle] = useState(meshStyle)
  
  // MediaPipe variables
  const meshRef = useRef<any>(null)
  const cameraRef = useRef<any>(null)
  const isInitializedRef = useRef(false)

  // Face detection parameters
  const FRONT_THR = 0.05
  const YAW_THR = 0.12
  const HOLD_FR = 6
  const PROX_FRONT = 0.20  // Điều chỉnh dựa trên giá trị thực tế: 0.244
  const FACE_FRONT = 0.25  // Điều chỉnh dựa trên giá trị thực tế: 0.327
  const PROX_SIDE = 0.18   // Điều chỉnh cho side view
  const FACE_SIDE = 0.22   // Điều chỉnh cho side view
  const QHOLD_FRONT = 1    // Giữ nguyên 1 để chụp ngay
  const QHOLD_SIDE = 1     // Giữ nguyên 1 để chụp ngay

  // State variables for face detection
  const [baselineEye, setBaselineEye] = useState(0)
  const [baselineFace, setBaselineFace] = useState(0)
  const [frontQualityLocked, setFrontQualityLocked] = useState(false)
  const [qHold, setQHold] = useState(0)
  const [frontHold, setFrontHold] = useState(0)
  const [leftHold, setLeftHold] = useState(0)
  const [rightHold, setRightHold] = useState(0)

  // Load MediaPipe scripts
  useEffect(() => {
    const loadMediaPipe = async () => {
      if (window.FaceMesh && window.drawingUtils) {
        console.log('MediaPipe already loaded')
        return
      }

      try {
        console.log('Loading MediaPipe scripts...')
        // Load MediaPipe scripts
        const scripts = [
          'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js',
          'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js',
          'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js'
        ]

        for (const src of scripts) {
          const script = document.createElement('script')
          script.src = src
          script.async = true
          document.head.appendChild(script)
          await new Promise((resolve, reject) => {
            script.onload = () => {
              console.log('Loaded script:', src)
              resolve(true)
            }
            script.onerror = reject
          })
        }
        
        console.log('All MediaPipe scripts loaded successfully')
        console.log('FaceMesh available:', !!window.FaceMesh)
        console.log('drawingUtils available:', !!window.drawingUtils)
      } catch (err) {
        console.error('Error loading MediaPipe:', err)
        setError('Không thể tải MediaPipe. Vui lòng thử lại.')
      }
    }

    loadMediaPipe()
  }, [])

  // Initialize camera
  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Trình duyệt không hỗ trợ camera')
      return
    }

    if (!window.isSecureContext && location.hostname !== 'localhost') {
      setError('Cần HTTPS hoặc localhost để dùng camera')
      return
    }

    try {
      setError(null)
      setStatus('Đang yêu cầu quyền camera...')
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 720 },
          height: { ideal: 960 },
          facingMode: 'user'
        },
        audio: false
      })

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        setStream(mediaStream)
        setIsStreamActive(true)
        setStatus('Camera đã bật')
      }
    } catch (err: any) {
      console.error('Camera error:', err)
      setError(`Không mở được camera: ${err.message}`)
    }
  }, [])

  // Initialize MediaPipe FaceMesh
  const initFaceMesh = useCallback(async () => {
    if (!window.FaceMesh || isInitializedRef.current) return

    try {
      meshRef.current = new window.FaceMesh({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
      })

      meshRef.current.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.6
      })

      meshRef.current.onResults(onResults)

      if (videoRef.current) {
        cameraRef.current = new window.Camera(videoRef.current, {
          onFrame: async () => {
            if (meshRef.current) {
              await meshRef.current.send({ image: videoRef.current })
            }
          },
          width: 720,
          height: 960
        })
        await cameraRef.current.start()
        setStatus('Camera đang chạy')
      }
    } catch (err: any) {
      console.error('FaceMesh error:', err)
      setError('Không khởi động xử lý khuôn mặt: ' + err.message)
    }
  }, [])

  // Face detection helpers
  const dist = (a: any, b: any) => Math.hypot(a.x - b.x, a.y - b.y)

  const simpleYaw = (landmarks: any[]) => {
    const L = landmarks[33]
    const R = landmarks[263]
    const N = landmarks[1]
    const midX = (L.x + R.x) / 2
    const eyeDist = Math.max(0.0001, Math.abs(R.x - L.x))
    return (N.x - midX) / eyeDist // âm: trái | dương: phải
  }

  const getFullFaceBox = (landmarks: any[], W: number, H: number) => {
    const li = (i: number) => landmarks[i] || null
    const topP = li(10)
    const botP = li(152)
    const leftP = li(234)
    const rightP = li(454)

    let minX = Math.min(leftP?.x ?? 1, ...landmarks.map((p: any) => p.x))
    let maxX = Math.max(rightP?.x ?? 0, ...landmarks.map((p: any) => p.x))
    let minY = Math.min(topP?.y ?? 1, ...landmarks.map((p: any) => p.y))
    let maxY = Math.max(botP?.y ?? 0, ...landmarks.map((p: any) => p.y))

    let x = minX * W
    let y = minY * H
    let w = (maxX - minX) * W
    let h = (maxY - minY) * H

    const mx = w * 0.15      // Giảm từ 0.28 để khung sát hơn
    const myTop = h * 0.15   // Giảm từ 0.30 để khung sát hơn
    const myBot = h * 0.20   // Giảm từ 0.42 để khung sát hơn

    x = Math.max(0, x - mx)
    y = Math.max(0, y - myTop)
    w = Math.min(W - x, w + 2 * mx)
    h = Math.min(H - y, h + myTop + myBot)

    if (x + w > W) w = W - x
    if (y + h > H) h = H - y

    return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) }
  }

  const cropFromFrame = (box: any) => {
    if (!frameCanvasRef.current) return ""
    const out = document.createElement('canvas')
    out.width = box.w
    out.height = box.h
    const ctx = out.getContext('2d')
    if (ctx) {
      ctx.drawImage(frameCanvasRef.current, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h)
    }
    return out.toDataURL('image/jpeg', 0.95)
  }

  const snapshot = (tag: "front" | "left" | "right", box: any, eyeFrac: number, faceRatio: number) => {
    const data = cropFromFrame(box)
    setCapturedImages(prev => ({ ...prev, [tag]: data }))
    onCapture(data, tag)

    if (tag === 'front') {
      if (!frontQualityLocked) {
        setFrontQualityLocked(true)
        setBaselineEye(eyeFrac)
        setBaselineFace(faceRatio)
      }
      setHint('Tốt! QUAY PHẢI & giữ ổn định (viền xanh) để chụp…')
    } else if (tag === 'left') {
      setHint('Tốt! QUAY TRÁI & giữ ổn định (viền xanh) để chụp…')
    } else if (tag === 'right') {
      setHint('Đủ 3 ảnh. Kiểm tra preview rồi nhấn GỬI.')
    }
  }

  // MediaPipe results handler
  const onResults = useCallback((results: any) => {
    if (!overlayRef.current || !frameCanvasRef.current || !videoRef.current) return

    const overlay = overlayRef.current
    const frameCanvas = frameCanvasRef.current
    const video = videoRef.current
    const ctx = overlay.getContext('2d')
    const fctx = frameCanvas.getContext('2d')

    if (!ctx || !fctx) {
      console.error('Canvas context not available')
      return
    }

    console.log('onResults called', { 
      meshEnabled, 
      drawingUtils: !!window.drawingUtils, 
      FaceMesh: !!window.FaceMesh,
      landmarks: results.multiFaceLandmarks?.length 
    })

    // Get video dimensions
    const videoWidth = video.videoWidth || 720
    const videoHeight = video.videoHeight || 960
    const rect = overlay.getBoundingClientRect()
    
    // Calculate aspect ratio and positioning
    const videoAspect = videoWidth / videoHeight
    const containerAspect = rect.width / rect.height
    
    let displayWidth, displayHeight, offsetX = 0, offsetY = 0
    
    if (videoAspect > containerAspect) {
      displayHeight = rect.height
      displayWidth = rect.height * videoAspect
      offsetX = (rect.width - displayWidth) / 2
    } else {
      displayWidth = rect.width
      displayHeight = rect.width / videoAspect
      offsetY = (rect.height - displayHeight) / 2
    }

    // Update frame canvas with correct aspect ratio
    fctx.clearRect(0, 0, frameCanvas.width, frameCanvas.height)
    fctx.drawImage(results.image, 0, 0, frameCanvas.width, frameCanvas.height)

    // Update overlay with correct positioning
    ctx.clearRect(0, 0, overlay.width, overlay.height)
    ctx.drawImage(results.image, offsetX, offsetY, displayWidth, displayHeight)

    const landmarks = results.multiFaceLandmarks && results.multiFaceLandmarks[0]
    if (!landmarks) {
      setStatus('Không thấy khuôn mặt')
      return
    }

    // Draw face mesh tessellation
    if (meshEnabled) {
      console.log('Drawing mesh tessellation...', { landmarks: landmarks.length, meshEnabled })
      
        if (window.drawingUtils && window.FaceMesh) {
          // Use MediaPipe drawing utils with enhanced tessellation
          try {
            // Style 1: Mesh tessellation vừa phải như hình mẫu
            if (currentMeshStyle === "ultra-smooth") {
              // Ultra-smooth: Tessellation nhẹ với outline rõ ràng
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_TESSELATION, { 
                lineWidth: 0.3,
                color: 'rgba(255, 255, 255, 0.5)'
              })
              // Outline rõ ràng
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_FACE_OVAL, { 
                lineWidth: 1.2,
                color: 'rgba(255, 255, 255, 0.9)'
              })
              // Các đường chính
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_LEFT_EYE, { 
                lineWidth: 0.6,
                color: 'rgba(255, 255, 255, 0.7)'
              })
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_RIGHT_EYE, { 
                lineWidth: 0.6,
                color: 'rgba(255, 255, 255, 0.7)'
              })
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_LIPS, { 
                lineWidth: 0.6,
                color: 'rgba(255, 255, 255, 0.7)'
              })
            } else if (currentMeshStyle === "detailed") {
              // Detailed: Tessellation vừa phải với các điểm nút
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_TESSELATION, { 
                lineWidth: 0.4,
                color: 'rgba(255, 255, 255, 0.6)'
              })
              // Outline rõ ràng
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_FACE_OVAL, { 
                lineWidth: 1.5,
                color: 'rgba(255, 255, 255, 0.95)'
              })
              // Vẽ các điểm nút quan trọng
              ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
              for (let i = 0; i < landmarks.length; i += 15) { // Mỗi 15 điểm thay vì 10
                const point = landmarks[i]
                const x = point.x * displayWidth + offsetX
                const y = point.y * displayHeight + offsetY
                ctx.beginPath()
                ctx.arc(x, y, 0.6, 0, 2 * Math.PI)
                ctx.fill()
              }
            } else {
              // Simple: Tessellation nhẹ với outline
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_TESSELATION, { 
                lineWidth: 0.3,
                color: 'rgba(255, 255, 255, 0.4)'
              })
              // Outline rõ ràng
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_FACE_OVAL, { 
                lineWidth: 1.0,
                color: 'rgba(255, 255, 255, 0.9)'
              })
              // Các đường chính
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_LEFT_EYE, { 
                lineWidth: 0.5,
                color: 'rgba(255, 255, 255, 0.7)'
              })
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_RIGHT_EYE, { 
                lineWidth: 0.5,
                color: 'rgba(255, 255, 255, 0.7)'
              })
              window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_LIPS, { 
                lineWidth: 0.5,
                color: 'rgba(255, 255, 255, 0.7)'
              })
            }
            
            // Vẽ mũi cho tất cả styles
            window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_NOSE, { 
              lineWidth: 0.6,
              color: 'rgba(255, 255, 255, 0.7)'
            })
            
          } catch (e) {
            console.error('Error drawing tessellation:', e)
          }
        } else {
          // Fallback: Vẽ mesh tessellation vừa phải
          console.log('Using tessellation fallback mesh drawing')
          
          // Vẽ face outline
          const faceOutlinePoints = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
          ctx.lineWidth = 1.5
          ctx.beginPath()
          for (let i = 0; i < faceOutlinePoints.length; i++) {
            const pointIndex = faceOutlinePoints[i]
            if (pointIndex < landmarks.length) {
              const point = landmarks[pointIndex]
              const x = point.x * displayWidth + offsetX
              const y = point.y * displayHeight + offsetY
              if (i === 0) {
                ctx.moveTo(x, y)
              } else {
                ctx.lineTo(x, y)
              }
            }
          }
          ctx.closePath()
          ctx.stroke()
          
          // Vẽ tessellation vừa phải - mỗi 3 điểm
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
          ctx.lineWidth = 0.3
          
          const tessellationPoints = []
          for (let i = 0; i < landmarks.length; i += 3) {
            tessellationPoints.push(i)
          }
          
          // Vẽ connections giữa các điểm gần nhau
          for (let i = 0; i < tessellationPoints.length; i++) {
            const pointIndex = tessellationPoints[i]
            const point = landmarks[pointIndex]
            const x = point.x * displayWidth + offsetX
            const y = point.y * displayHeight + offsetY
            
            // Kết nối với các điểm gần
            for (let j = i + 1; j < Math.min(i + 8, tessellationPoints.length); j++) {
              const nextIndex = tessellationPoints[j]
              const nextPoint = landmarks[nextIndex]
              const nextX = nextPoint.x * displayWidth + offsetX
              const nextY = nextPoint.y * displayHeight + offsetY
              
              const distance = Math.sqrt((x - nextX) ** 2 + (y - nextY) ** 2)
              
              // Chỉ kết nối các điểm gần nhau
              if (distance < 25) {
                ctx.beginPath()
                ctx.moveTo(x, y)
                ctx.lineTo(nextX, nextY)
                ctx.stroke()
              }
            }
          }
          
          // Vẽ các điểm nút quan trọng
          ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
          for (let i = 0; i < tessellationPoints.length; i += 2) {
            const pointIndex = tessellationPoints[i]
            const point = landmarks[pointIndex]
            const x = point.x * displayWidth + offsetX
            const y = point.y * displayHeight + offsetY
            
            ctx.beginPath()
            ctx.arc(x, y, 0.4, 0, 2 * Math.PI)
            ctx.fill()
          }
        }
    } else if (window.drawingUtils && window.FaceMesh) {
      // Simple face oval only when mesh is disabled
      window.drawingUtils.drawConnectors(ctx, landmarks, window.FaceMesh.FACEMESH_FACE_OVAL, { 
        lineWidth: 2.0,
        color: 'rgba(0, 255, 255, 0.8)'
      })
    }

    // Calculate face box with correct aspect ratio
    const box = getFullFaceBox(landmarks, displayWidth, displayHeight)
    const faceRatio = (box.w * box.h) / (displayWidth * displayHeight)
    const eyeFrac = Math.abs(landmarks[263].x - landmarks[33].x)
    const yaw = simpleYaw(landmarks)
    
    // Adjust box coordinates for overlay positioning
    const adjustedBox = {
      x: box.x + offsetX,
      y: box.y + offsetY,
      w: box.w,
      h: box.h
    }

    // Quality thresholds
    let proxThr = (currentAngle === 'front') ? PROX_FRONT : PROX_SIDE
    let faceThr = (currentAngle === 'front') ? FACE_FRONT : FACE_SIDE
    
    if (frontQualityLocked && currentAngle !== 'front') {
      proxThr = Math.min(proxThr, baselineEye * 0.70)
      faceThr = Math.min(faceThr, baselineFace * 0.75)
    }

    // Fallback: Đảm bảo ngưỡng không quá cao
    if (proxThr > 0.25) proxThr = 0.25
    if (faceThr > 0.20) faceThr = 0.20

    const need = (currentAngle === 'front') ? QHOLD_FRONT : QHOLD_SIDE
    const qNow = (eyeFrac >= proxThr) && (faceRatio >= faceThr)
    const newQHold = qNow ? qHold + 1 : 0
    setQHold(newQHold)

    // Debug log chi tiết để kiểm tra QHold
    if (Math.random() < 0.5) { // Tăng lên 50% để debug
      console.log(`🔍 Debug - Angle: ${currentAngle}`)
      console.log(`📊 Values - EyeFrac: ${eyeFrac.toFixed(3)}, FaceRatio: ${faceRatio.toFixed(3)}`)
      console.log(`🎯 Thresholds - ProxThr: ${proxThr.toFixed(3)}, FaceThr: ${faceThr.toFixed(3)}`)
      console.log(`✅ Quality - QNow: ${qNow}, OldQHold: ${qHold}, NewQHold: ${newQHold}/${need}`)
      console.log(`🟢 Ready: ${newQHold >= need ? 'YES' : 'NO'}`)
      console.log(`📈 EyeFrac >= ProxThr: ${eyeFrac >= proxThr}, FaceRatio >= FaceThr: ${faceRatio >= faceThr}`)
    }

    // Draw guidance border
    ctx.lineWidth = 2
    ctx.strokeStyle = (newQHold >= need) ? 'rgba(34,197,94,0.95)' : 'rgba(245,158,11,0.95)'
    ctx.strokeRect(adjustedBox.x, adjustedBox.y, adjustedBox.w, adjustedBox.h)

    // Auto capture logic
    if (newQHold >= need) {
      if (currentAngle === 'front') {
        if (Math.abs(yaw) <= FRONT_THR) {
          const newFrontHold = frontHold + 1
          setFrontHold(newFrontHold)
          if (newFrontHold >= HOLD_FR) {
            snapshot('front', box, eyeFrac, faceRatio)
          }
        } else {
          setFrontHold(0)
        }
        setStatus('Chất lượng OK – giữ TRỰC DIỆN để chụp…')
      } else if (currentAngle === 'left') {
        if (yaw <= -YAW_THR) {
          const newLeftHold = leftHold + 1
          setLeftHold(newLeftHold)
          if (newLeftHold >= HOLD_FR) {
            snapshot('left', box, eyeFrac, faceRatio)
          }
        } else {
          setLeftHold(0)
        }
        setStatus('Chất lượng OK – giữ QUAY PHẢI để chụp…')
      } else if (currentAngle === 'right') {
        if (yaw >= YAW_THR) {
          const newRightHold = rightHold + 1
          setRightHold(newRightHold)
          if (newRightHold >= HOLD_FR) {
            snapshot('right', box, eyeFrac, faceRatio)
          }
        } else {
          setRightHold(0)
        }
        setStatus('Chất lượng OK – giữ QUAY TRÁI để chụp…')
      }
    } else {
      setFrontHold(0)
      setLeftHold(0)
      setRightHold(0)
      setStatus('Vui lòng LẠI GẦN camera để ảnh rõ hơn')
      
      if (currentAngle === 'front') {
        setHint('Nhìn TRỰC DIỆN & lại gần đến khi viền xanh (ngưỡng tối ưu)…')
      } else if (currentAngle === 'left') {
        setHint('QUAY PHẢI & lại gần một chút đến khi viền xanh…')
      } else if (currentAngle === 'right') {
        setHint('QUAY TRÁI & lại gần một chút đến khi viền xanh…')
      }
    }
  }, [currentAngle, qHold, frontHold, leftHold, rightHold, frontQualityLocked, baselineEye, baselineFace])

  // Resize overlay
  const resizeOverlay = useCallback(() => {
    if (!overlayRef.current || !videoRef.current) return
    
    const rect = overlayRef.current.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    
    // Get video dimensions
    const videoWidth = videoRef.current.videoWidth || 720
    const videoHeight = videoRef.current.videoHeight || 960
    
    // Calculate aspect ratio
    const videoAspect = videoWidth / videoHeight
    const containerAspect = rect.width / rect.height
    
    let displayWidth, displayHeight, offsetX = 0, offsetY = 0
    
    if (videoAspect > containerAspect) {
      // Video is wider than container
      displayHeight = rect.height
      displayWidth = rect.height * videoAspect
      offsetX = (rect.width - displayWidth) / 2
    } else {
      // Video is taller than container
      displayWidth = rect.width
      displayHeight = rect.width / videoAspect
      offsetY = (rect.height - displayHeight) / 2
    }
    
    overlayRef.current.width = Math.floor(rect.width * dpr)
    overlayRef.current.height = Math.floor(rect.height * dpr)
    
    if (frameCanvasRef.current) {
      frameCanvasRef.current.width = Math.floor(displayWidth * dpr)
      frameCanvasRef.current.height = Math.floor(displayHeight * dpr)
    }
  }, [])

  // Initialize everything
  useEffect(() => {
    const init = async () => {
      await startCamera()
      await initFaceMesh()
      resizeOverlay()
    }
    
    init()
    
    // Add video event listener for resize
    const handleVideoLoadedMetadata = () => {
      resizeOverlay()
    }
    
    if (videoRef.current) {
      videoRef.current.addEventListener('loadedmetadata', handleVideoLoadedMetadata)
    }
    
    window.addEventListener('resize', resizeOverlay)
    return () => {
      window.removeEventListener('resize', resizeOverlay)
      if (videoRef.current) {
        videoRef.current.removeEventListener('loadedmetadata', handleVideoLoadedMetadata)
      }
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
      if (cameraRef.current) {
        cameraRef.current.stop()
      }
    }
  }, [])

  // Reset when angle changes
  useEffect(() => {
    setQHold(0)
    setFrontHold(0)
    setLeftHold(0)
    setRightHold(0)
  }, [currentAngle])

  const getStatusColor = () => {
    if (error) return "destructive"
    if (status.includes("OK")) return "default"
    if (status.includes("Camera đã bật") || status.includes("Camera đang chạy")) return "secondary"
    return "outline"
  }

  return (
    <Card className={`p-6 ${className}`}>
      <div className="space-y-4">
        {/* Status and hint */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Badge variant={getStatusColor() as any}>{status}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">{hint}</p>
        </div>

        {/* Camera view */}
        <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '3/4' }}>
          {error ? (
            <div className="flex items-center justify-center h-full text-destructive">
              <div className="text-center">
                <Camera className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">{error}</p>
                <Button variant="outline" size="sm" onClick={startCamera} className="mt-2">
                  Thử lại
                </Button>
              </div>
            </div>
          ) : (
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="absolute inset-0 w-full h-full object-cover"
                style={{ 
                  transform: 'scaleX(-1)',
                  objectFit: 'cover'
                }}
              />
              <canvas 
                ref={overlayRef} 
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ 
                  transform: 'scaleX(-1)',
                  objectFit: 'cover'
                }}
              />
              <canvas ref={frameCanvasRef} className="hidden" />
            </>
          )}
        </div>

        {/* Captured images preview */}
        {Object.values(capturedImages).some(img => img) && (
          <div className="grid grid-cols-3 gap-2">
            {(['front', 'left', 'right'] as const).map((angle) => (
              <div key={angle} className="relative">
                <div className="text-xs text-muted-foreground mb-1">
                  {angle === 'front' ? 'Trực diện' : angle === 'left' ? 'Phải' : 'Trái'}
                </div>
                <div className="relative rounded-lg overflow-hidden bg-muted">
                  {capturedImages[angle] ? (
                    <>
                      <img 
                        src={capturedImages[angle]} 
                        alt={`${angle} capture`}
                        className="w-full h-20 object-cover"
                      />
                      <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-20 flex items-center justify-center">
                      <Camera className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}
