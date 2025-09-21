"use client"

import { useRef, useEffect, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Camera, Square, RotateCcw } from "lucide-react"

interface CameraCaptureProps {
  onCapture: (imageData: string) => void
  isCapturing?: boolean
  showPreview?: boolean
  className?: string
}

export function CameraCapture({
  onCapture,
  isCapturing = false,
  showPreview = true,
  className = "",
}: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [isStreamActive, setIsStreamActive] = useState(false)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)

  const startCamera = useCallback(async () => {
    if (isInitialized) return // Prevent multiple initializations
    
    try {
      setError(null)
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280, min: 640 },
          height: { ideal: 720, min: 480 },
          facingMode: "user",
          frameRate: { ideal: 30, max: 60 }
        },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        setStream(mediaStream)
        setIsStreamActive(true)
        setIsInitialized(true)
      }
    } catch (err) {
      console.error("Error accessing camera:", err)
      setError("Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập.")
    }
  }, [isInitialized])

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
      setIsStreamActive(false)
      setIsInitialized(false)
    }
  }, [stream])

  const captureImage = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext("2d")

    if (!context) return

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    // Draw the video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height)

    // Convert to base64
    const imageData = canvas.toDataURL("image/jpeg", 0.8)
    setCapturedImage(imageData)
    onCapture(imageData)
  }, [onCapture])

  const retakePhoto = useCallback(() => {
    setCapturedImage(null)
  }, [])

  // Add video event handlers for better stability
  const handleVideoLoadedMetadata = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(console.error)
    }
  }, [])

  const handleVideoError = useCallback(() => {
    setError("Lỗi phát video. Vui lòng thử lại.")
    setIsStreamActive(false)
  }, [])

  useEffect(() => {
    startCamera()
    return () => stopCamera()
  }, []) // Remove dependencies to prevent infinite loop

  return (
    <Card className={`p-6 ${className}`}>
      <div className="space-y-4">
        <div className="relative bg-muted rounded-lg overflow-hidden">
          {error ? (
            <div className="flex items-center justify-center min-h-[300px] text-destructive">
              <div className="text-center">
                <Camera className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">{error}</p>
                <Button variant="outline" size="sm" onClick={startCamera} className="mt-2 bg-transparent">
                  Thử lại
                </Button>
              </div>
            </div>
          ) : capturedImage && showPreview ? (
            <div className="relative">
              <img src={capturedImage || "/placeholder.svg"} alt="Captured" className="w-full h-auto max-h-[70vh] object-contain" />
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <div className="bg-white/90 rounded-lg p-2">
                  <p className="text-sm font-medium text-foreground">Ảnh đã chụp</p>
                </div>
              </div>
            </div>
          ) : (
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-auto max-h-[70vh] object-contain"
                style={{ 
                  transform: 'scaleX(-1)', // Mirror the video
                  transition: 'none' // Prevent CSS transitions that might cause flicker
                }}
                onLoadedMetadata={handleVideoLoadedMetadata}
                onError={handleVideoError}
              />
              {/* Face detection overlay */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <div className="w-48 h-48 border-2 border-accent rounded-full opacity-50"></div>
                </div>
              </div>
            </>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />

        <div className="flex gap-2 justify-center">
          {capturedImage ? (
            <Button onClick={retakePhoto} variant="outline" className="flex items-center gap-2 bg-transparent">
              <RotateCcw className="h-4 w-4" />
              Chụp lại
            </Button>
          ) : (
            <Button
              onClick={captureImage}
              disabled={!isStreamActive || isCapturing}
              className="flex items-center gap-2"
            >
              <Square className="h-4 w-4" />
              {isCapturing ? "Đang xử lý..." : "Chụp ảnh"}
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}
