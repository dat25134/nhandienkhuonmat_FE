"use client"

import type React from "react"

import { useState } from "react"
import { apiFetch } from "@/lib/api"
import { MediaPipeCameraCapture } from "@/components/mediapipe-camera-capture"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, Camera, Upload, User, ArrowRight, ArrowLeft, RotateCcw } from "lucide-react"

interface TrainingStep {
  id: string
  title: string
  description: string
  angle: "front" | "left" | "right"
  completed: boolean
  imageData?: string
}

interface DelegateInfo {
  name: string
  organization: string
  position: string
  email: string
  phone: string
  notes: string
  avatar?: string
}

export default function TrainingPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [toasts, setToasts] = useState<{ id: number; type: 'success' | 'error'; message: string }[]>([])
  const pushToast = (type: 'success' | 'error', message: string, ttlMs = 4000) => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, type, message }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), ttlMs)
  }
  const [resetToken, setResetToken] = useState(0)
  const [delegateInfo, setDelegateInfo] = useState<DelegateInfo>({
    name: "",
    organization: "",
    position: "",
    email: "",
    phone: "",
    notes: "",
  })
  const [trainingSteps, setTrainingSteps] = useState<TrainingStep[]>([
    {
      id: "front",
      title: "Ảnh chính diện",
      description: "Nhìn thẳng vào camera, khuôn mặt hướng về phía trước",
      angle: "front",
      completed: false,
    },
    {
      id: "left",
      title: "Ảnh nghiêng trái",
      description: "Xoay khuôn mặt sang trái khoảng 45 độ",
      angle: "left",
      completed: false,
    },
    {
      id: "right",
      title: "Ảnh nghiêng phải",
      description: "Xoay khuôn mặt sang phải khoảng 45 độ",
      angle: "right",
      completed: false,
    },
  ])
  const [showSuccess, setShowSuccess] = useState(false)

  const completedSteps = trainingSteps.filter((step) => step.completed).length
  const progress = (completedSteps / trainingSteps.length) * 100

  const handleCapture = async (imageData: string, angle: "front" | "left" | "right") => {
    // Chỉ xử lý nếu góc này chưa completed để tránh nhấp nháy
    const stepIndex = trainingSteps.findIndex(step => step.angle === angle)
    if (stepIndex === -1 || trainingSteps[stepIndex]?.completed) return
    setIsProcessing(true)

    try {
      // Simulate processing time
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Find the step by angle (double-check after delay)
      if (stepIndex !== -1) {
        const updatedSteps = [...trainingSteps]
        updatedSteps[stepIndex] = {
          ...updatedSteps[stepIndex],
          completed: true,
          imageData,
        }
        setTrainingSteps(updatedSteps)

        // Auto-advance to next incomplete step
        const nextIncompleteStep = updatedSteps.findIndex(step => !step.completed)
        if (nextIncompleteStep !== -1) {
          setCurrentStep(nextIncompleteStep)
        }
      }
    } catch (error) {
      console.error("Training capture error:", error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setDelegateInfo({
          ...delegateInfo,
          avatar: e.target?.result as string,
        })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async () => {
    setIsProcessing(true)

    try {
      // Simulate API call to save training data
      const trainingData = {
        delegateInfo,
        trainingImages: trainingSteps.map((step) => ({
          angle: step.angle,
          imageData: step.imageData,
        })),
        timestamp: new Date().toISOString(),
      }

      // In real implementation, send to Python backend
      const res = await apiFetch("/api/training", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(trainingData),
      })
      if (!res.ok) {
        let errorMessage = `Lỗi lưu training (${res.status})`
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
        pushToast('error', errorMessage, 5000)
        return
      }

      await new Promise((resolve) => setTimeout(resolve, 2000))

      setShowSuccess(true)
      pushToast('success', 'Lưu training thành công', 5000)
    } catch (error) {
      console.error("Training submission error:", error)
      let errorMessage = 'Có lỗi khi lưu training. Vui lòng thử lại.'
      
      // Handle different types of errors
      if (error instanceof Error) {
        if (error.message.includes('fetch')) {
          errorMessage = 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.'
        } else if (error.message.includes('timeout')) {
          errorMessage = 'Request timeout. Vui lòng thử lại.'
        } else {
          errorMessage = error.message
        }
      }
      
      pushToast('error', errorMessage, 5000)
    } finally {
      setIsProcessing(false)
    }
  }

  const resetTraining = () => {
    setCurrentStep(0)
    setTrainingSteps(
      trainingSteps.map((step) => ({
        ...step,
        completed: false,
        imageData: undefined,
      })),
    )
    setDelegateInfo({
      name: "",
      organization: "",
      position: "",
      email: "",
      phone: "",
      notes: "",
    })
    setShowSuccess(false)
  }

  const retakePhoto = (stepIndex: number) => {
    const updatedSteps = [...trainingSteps]
    updatedSteps[stepIndex] = {
      ...updatedSteps[stepIndex],
      completed: false,
      imageData: undefined,
    }
    setTrainingSteps(updatedSteps)
    setCurrentStep(stepIndex)
  }

  const retakeAllPhotos = () => {
    setTrainingSteps(steps => steps.map(s => ({ ...s, completed:false, imageData: undefined })))
    setCurrentStep(0)
    setResetToken(t => t + 1)
  }

  if (showSuccess) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
              <CardTitle className="text-2xl text-green-800">Training hoàn thành!</CardTitle>
              <CardDescription className="text-green-600">
                Thông tin và dữ liệu khuôn mặt của bạn đã được lưu thành công
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-white rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-2">Thông tin đã đăng ký:</h3>
                <div className="text-left space-y-1 text-sm">
                  <p>
                    <strong>Họ tên:</strong> {delegateInfo.name}
                  </p>
                  <p>
                    <strong>Tổ chức:</strong> {delegateInfo.organization}
                  </p>
                  <p>
                    <strong>Chức vụ:</strong> {delegateInfo.position}
                  </p>
                  <p>
                    <strong>Email:</strong> {delegateInfo.email}
                  </p>
                </div>
              </div>
              <p className="text-green-700">Bạn có thể sử dụng hệ thống check-in bằng khuôn mặt ngay bây giờ!</p>
              <div className="flex gap-2 justify-center">
                <Button onClick={resetTraining} variant="outline" className="bg-transparent">
                  Training mới
                </Button>
                <Button onClick={() => (window.location.href = "/checkin")}>Đi đến Check-in</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const allPhotosCompleted = trainingSteps.every((step) => step.completed)
  const canSubmit = allPhotosCompleted && delegateInfo.name && delegateInfo.organization && delegateInfo.email

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Toasts (top-right) */}
        <div className="pointer-events-none fixed top-4 right-4 z-50 space-y-2">
          {toasts.map((t) => (
            <div key={t.id} className={`pointer-events-auto rounded-md border px-3 py-2 shadow-md text-sm ${t.type === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
              {t.message}
            </div>
          ))}
        </div>
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Training hệ thống nhận diện</h1>
          <p className="text-muted-foreground">
            Chụp 3 ảnh khuôn mặt từ các góc độ khác nhau và nhập thông tin cá nhân
          </p>
        </div>

        {/* Progress */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Tiến độ training</CardTitle>
              <Badge variant="secondary">{completedSteps}/3 ảnh hoàn thành</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={progress} className="mb-4" />
            <div className="grid grid-cols-3 gap-4">
              {trainingSteps.map((step, index) => (
                <div
                  key={step.id}
                  className={`text-center p-3 rounded-lg border ${
                    step.completed
                      ? "bg-green-50 border-green-200"
                      : index === currentStep
                        ? "bg-accent/10 border-accent"
                        : "bg-muted border-border"
                  }`}
                >
                  <div className="flex items-center justify-center mb-2">
                    {step.completed ? (
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    ) : (
                      <Camera className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                  <h3 className="font-medium text-sm">{step.title}</h3>
                  {step.completed && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => retakePhoto(index)}
                      className="mt-2 text-xs bg-transparent"
                    >
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Chụp lại
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Camera Section */}
          <div className="space-y-4">
            <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    {trainingSteps[currentStep]?.title}
                  </CardTitle>
                  <CardDescription>{trainingSteps[currentStep]?.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <MediaPipeCameraCapture 
                    onCapture={handleCapture} 
                    currentAngle={trainingSteps[currentStep]?.angle || "front"}
                    isCapturing={isProcessing}
                    showMesh={true}
                    meshStyle="ultra-smooth"
                    resetKey={resetToken}
                  />
                  <div className="flex justify-between mt-4">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                      disabled={currentStep === 0}
                      className="bg-transparent"
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Trước
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(Math.min(trainingSteps.length - 1, currentStep + 1))}
                      disabled={currentStep === trainingSteps.length - 1}
                      className="bg-transparent"
                    >
                      Sau
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

            {/* Completed Photos Preview */}
            {completedSteps > 0 && (
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <CardTitle>Ảnh đã chụp</CardTitle>
                  <Button variant="outline" size="sm" onClick={retakeAllPhotos} className="bg-transparent">
                    <RotateCcw className="h-3 w-3 mr-2" />
                    Chụp lại tất cả
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-2">
                    {trainingSteps.map((step) => (
                      <div key={step.id} className="text-center">
                        {step.completed && step.imageData ? (
                          <img
                            src={step.imageData || "/placeholder.svg"}
                            alt={step.title}
                            className="w-full aspect-square object-cover rounded-lg border"
                          />
                        ) : (
                          <div className="w-full aspect-square bg-muted rounded-lg border flex items-center justify-center">
                            <Camera className="h-8 w-8 text-muted-foreground" />
                          </div>
                        )}
                        <p className="text-xs mt-1 text-muted-foreground">{step.title}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Information Form */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Thông tin cá nhân
                </CardTitle>
                <CardDescription>Vui lòng điền đầy đủ thông tin để hoàn tất đăng ký</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Họ và tên *</Label>
                  <Input
                    id="name"
                    value={delegateInfo.name}
                    onChange={(e) => setDelegateInfo({ ...delegateInfo, name: e.target.value })}
                    placeholder="Nhập họ và tên đầy đủ"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="organization">Tổ chức/Công ty *</Label>
                  <Input
                    id="organization"
                    value={delegateInfo.organization}
                    onChange={(e) => setDelegateInfo({ ...delegateInfo, organization: e.target.value })}
                    placeholder="Tên tổ chức hoặc công ty"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="position">Chức vụ</Label>
                  <Input
                    id="position"
                    value={delegateInfo.position}
                    onChange={(e) => setDelegateInfo({ ...delegateInfo, position: e.target.value })}
                    placeholder="Chức vụ hiện tại"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={delegateInfo.email}
                    onChange={(e) => setDelegateInfo({ ...delegateInfo, email: e.target.value })}
                    placeholder="email@example.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Số điện thoại</Label>
                  <Input
                    id="phone"
                    value={delegateInfo.phone}
                    onChange={(e) => setDelegateInfo({ ...delegateInfo, phone: e.target.value })}
                    placeholder="Số điện thoại liên hệ"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Ghi chú</Label>
                  <Textarea
                    id="notes"
                    value={delegateInfo.notes}
                    onChange={(e) => setDelegateInfo({ ...delegateInfo, notes: e.target.value })}
                    placeholder="Thông tin bổ sung (tùy chọn)"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Avatar Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Ảnh đại diện (tùy chọn)
                </CardTitle>
                <CardDescription>Upload ảnh đại diện để hiển thị trong hệ thống</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  {delegateInfo.avatar ? (
                    <img
                      src={delegateInfo.avatar || "/placeholder.svg"}
                      alt="Avatar"
                      className="w-16 h-16 rounded-full object-cover border"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center border">
                      <User className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-accent file:text-accent-foreground hover:file:bg-accent/80"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <Button onClick={handleSubmit} disabled={!canSubmit || isProcessing} className="w-full" size="lg">
              {isProcessing ? "Đang xử lý..." : "Hoàn tất Training"}
            </Button>

            {!canSubmit && (
              <Alert>
                <AlertDescription>
                  Vui lòng hoàn thành chụp 3 ảnh và điền các thông tin bắt buộc (*) để tiếp tục.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
