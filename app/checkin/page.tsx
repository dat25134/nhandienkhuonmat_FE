"use client"

import { useState } from "react"
import { CheckinCameraCapture } from "@/components/checkin-camera-capture"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, AlertCircle, User, Calendar } from "lucide-react"
import { apiFetch, joinUrl } from "@/lib/api"

interface Delegate {
  id: string
  name: string
  organization: string
  position: string
  avatar?: string
  confidence?: number
  message: string
}

interface RecognitionResult {
  success: boolean
  delegates: Delegate[]
  message: string
}

export default function CheckinPage() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [result, setResult] = useState<RecognitionResult | null>(null)
  const [showWelcome, setShowWelcome] = useState(false)

  const handleCapture = async (imageData: string) => {
    setIsProcessing(true)
    setResult(null)

    try {
      const payload = {
        timestamp: new Date().toISOString(),
        images: [imageData],
      }
      const res = await apiFetch("/api/recognize/multi", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })
      // Check for HTTP errors first
      if (!res.ok) {
        let errorMessage = `Lỗi nhận diện (${res.status})`
        try {
          const errorData = await res.json()
          if (errorData?.error?.message) {
            errorMessage = errorData.error.message
          } else if (errorData?.message) {
            errorMessage = errorData.message
          }
        } catch (parseError) {
          // If can't parse JSON, use default message
        }
        setResult({
          success: false,
          delegates: [],
          message: errorMessage,
        })
        setShowWelcome(false)
        return
      }

      const data = await res.json()
      
      // Backend response structure: {count: number, faces: [{...}], recognized: boolean}
      const faces = data?.faces || []
      const isRecognized = Boolean(data?.recognized)
      
      if (isRecognized && faces.length > 0) {
        const delegates = faces.map((face: any) => ({
          id: String(face?.user_id ?? ""),
          name: String(face?.name ?? "Khách"),
          organization: String(face?.company ?? ""),
          position: String(face?.position ?? ""),
          avatar: face?.avatar ? joinUrl(face.avatar) : undefined,
          confidence: typeof face?.distance === 'number' ? (1 - face.distance) : undefined,
          message: String(face?.message ?? "Đã nhận diện thành công"),
        }))
        
        setResult({
          success: true,
          delegates,
          message: `Đã nhận diện ${delegates.length} đại biểu`,
        })
        setShowWelcome(true)
      } else {
        setResult({
          success: false,
          delegates: [],
          message: "Không nhận diện được. Vui lòng thử lại.",
        })
        setShowWelcome(false)
      }
    } catch (error) {
      console.error("Recognition error:", error)
      let errorMessage = "Có lỗi xảy ra trong quá trình nhận diện. Vui lòng thử lại."
      
      // Handle different types of errors
      if (error instanceof Error) {
        if (error.message.includes('fetch')) {
          errorMessage = 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.'
        } else if (error.message.includes('timeout')) {
          errorMessage = 'Request timeout. Vui lòng thử lại.'
        } else if (error.message.includes('NetworkError')) {
          errorMessage = 'Lỗi mạng. Vui lòng kiểm tra kết nối internet.'
        } else {
          errorMessage = error.message
        }
      }
      
      setResult({
        success: false,
        delegates: [],
        message: errorMessage,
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
              <CardDescription>Đặt khuôn mặt vào khung hình. Hệ thống sẽ quét liên tục và tự động gửi ảnh về backend để nhận diện.</CardDescription>
              </CardHeader>
              <CardContent>
                <CheckinCameraCapture 
                  onCapture={handleCapture}
                  isCapturing={isProcessing}
                  minIntervalMs={800}
                  cooldownMs={1200}
                  absentFramesToReset={20}
                  minEyeFrac={0.06}
                  minFaceRatio={0.035}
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
            {showWelcome && result?.success && result.delegates && result.delegates.length > 0 && (
              <Card className="border-green-200 bg-green-50">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4">
                    <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-2" />
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Check-in thành công
                    </Badge>
                  </div>
                  <CardTitle className="text-2xl text-green-800">
                    {result.delegates.length === 1 ? "Chào mừng!" : `Chào mừng ${result.delegates.length} đại biểu!`}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-center gap-2 text-sm text-green-600 mb-4">
                    <Calendar className="h-4 w-4" />
                    <span>Check-in lúc: {new Date().toLocaleString("vi-VN")}</span>
                  </div>
                  
                  {/* Display multiple delegates */}
                  <div className="space-y-4">
                    {result.delegates.map((delegate, index) => (
                      <div key={delegate.id} className="text-center space-y-3 p-4 bg-white/50 rounded-lg">
                        <div className="flex justify-center">
                          <img
                            src={delegate.avatar || "/placeholder.svg"}
                            alt={delegate.name}
                            className="w-20 h-20 rounded-full object-cover border-4 border-green-200"
                          />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-green-800">{delegate.name}</h3>
                          <p className="text-green-600">{delegate.position}</p>
                          <p className="text-green-600">{delegate.organization}</p>
                        </div>
                        {delegate.confidence && (
                          <p className="text-sm text-green-600">Độ chính xác: {Math.round(delegate.confidence * 100)}%</p>
                        )}
                        {delegate.message && (
                          <p className="text-sm text-green-700 italic">"{delegate.message}"</p>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <p className="text-green-700 font-medium text-center">{result.message}</p>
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
