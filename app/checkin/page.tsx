"use client"

import { useState } from "react"
import { MediaPipeCameraCapture } from "@/components/mediapipe-camera-capture"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, AlertCircle, User, Calendar } from "lucide-react"

interface RecognitionResult {
  success: boolean
  delegate?: {
    id: string
    name: string
    organization: string
    position: string
    avatar?: string
  }
  confidence?: number
  message: string
}

export default function CheckinPage() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [result, setResult] = useState<RecognitionResult | null>(null)
  const [showWelcome, setShowWelcome] = useState(false)

  const handleCapture = async (imageData: string, angle: "front" | "left" | "right") => {
    setIsProcessing(true)
    setResult(null)

    try {
      // Simulate API call to Python backend for face recognition
      // In real implementation, this would call your Python API endpoint
      await fetch("/api/recognize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: imageData,
          angle: angle,
          timestamp: new Date().toISOString(),
        }),
      })

      // Simulate response for demo purposes
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Mock successful recognition
      const mockResult: RecognitionResult = {
        success: true,
        delegate: {
          id: "DEL001",
          name: "Nguyễn Văn An",
          organization: "Công ty ABC",
          position: "Giám đốc",
          avatar: "/professional-headshot.png",
        },
        confidence: 0.95,
        message: "Chào mừng bạn đến với hội nghị!",
      }

      setResult(mockResult)
      if (mockResult.success) {
        setShowWelcome(true)
        // Auto hide welcome message after 5 seconds
        setTimeout(() => {
          setShowWelcome(false)
          setResult(null)
        }, 5000)
      }
    } catch (error) {
      console.error("Recognition error:", error)
      setResult({
        success: false,
        message: "Có lỗi xảy ra trong quá trình nhận diện. Vui lòng thử lại.",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const resetCheckin = () => {
    setResult(null)
    setShowWelcome(false)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Check-in Đại biểu</h1>
          <p className="text-muted-foreground">Vui lòng đứng trước camera để hệ thống nhận diện khuôn mặt của bạn</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Camera Section */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Camera nhận diện
                </CardTitle>
                <CardDescription>Đặt khuôn mặt vào khung hình và đợi hệ thống tự động chụp khi viền chuyển sang xanh</CardDescription>
              </CardHeader>
              <CardContent>
                <MediaPipeCameraCapture 
                  onCapture={handleCapture} 
                  currentAngle="front"
                  isCapturing={isProcessing}
                  showMesh={true}
                  meshStyle="ultra-smooth"
                />
              </CardContent>
            </Card>

            {/* Processing Status */}
            {isProcessing && (
              <Alert>
                <Clock className="h-4 w-4" />
                <AlertDescription>Đang xử lý nhận diện khuôn mặt, vui lòng đợi...</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Results Section */}
          <div className="space-y-4">
            {showWelcome && result?.success && result.delegate && (
              <Card className="border-green-200 bg-green-50">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4">
                    <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-2" />
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Check-in thành công
                    </Badge>
                  </div>
                  <CardTitle className="text-2xl text-green-800">Chào mừng!</CardTitle>
                </CardHeader>
                <CardContent className="text-center space-y-4">
                  <div className="flex justify-center">
                    <img
                      src={result.delegate.avatar || "/placeholder.svg"}
                      alt={result.delegate.name}
                      className="w-24 h-24 rounded-full object-cover border-4 border-green-200"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-green-800">{result.delegate.name}</h3>
                    <p className="text-green-600">{result.delegate.position}</p>
                    <p className="text-green-600">{result.delegate.organization}</p>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                    <Calendar className="h-4 w-4" />
                    <span>Check-in lúc: {new Date().toLocaleString("vi-VN")}</span>
                  </div>
                  <p className="text-green-700 font-medium">{result.message}</p>
                  {result.confidence && (
                    <p className="text-sm text-green-600">Độ chính xác: {Math.round(result.confidence * 100)}%</p>
                  )}
                </CardContent>
              </Card>
            )}

            {result && !result.success && (
              <Card className="border-red-200 bg-red-50">
                <CardHeader className="text-center">
                  <AlertCircle className="h-16 w-16 text-red-600 mx-auto mb-2" />
                  <CardTitle className="text-red-800">Không nhận diện được</CardTitle>
                </CardHeader>
                <CardContent className="text-center space-y-4">
                  <p className="text-red-700">{result.message}</p>
                  <div className="space-y-2 text-sm text-red-600">
                    <p>Vui lòng thử lại với các gợi ý sau:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Đảm bảo khuôn mặt được chiếu sáng đầy đủ</li>
                      <li>Nhìn thẳng vào camera</li>
                      <li>Không đeo khẩu trang hoặc kính đen</li>
                      <li>Đứng cách camera khoảng 50-80cm</li>
                    </ul>
                  </div>
                  <Button onClick={resetCheckin} variant="outline" className="bg-transparent">
                    Thử lại
                  </Button>
                </CardContent>
              </Card>
            )}

            {!result && !isProcessing && (
              <Card>
                <CardHeader>
                  <CardTitle>Hướng dẫn sử dụng</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="bg-accent text-accent-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">
                      1
                    </div>
                    <p className="text-sm">Đứng trước camera, đặt khuôn mặt vào khung hình</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-accent text-accent-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">
                      2
                    </div>
                    <p className="text-sm">Nhìn thẳng vào camera và đợi viền chuyển sang màu xanh</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-accent text-accent-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">
                      3
                    </div>
                    <p className="text-sm">Hệ thống sẽ tự động chụp và xử lý nhận diện</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
