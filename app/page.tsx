import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Camera, Users, UserCheck, Settings, Shield, Zap } from "lucide-react"

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-foreground mb-4">Hệ thống nhận diện khuôn mặt</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Giải pháp chuyên nghiệp cho việc quản lý và check-in đại biểu tại hội nghị
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center">
            <UserCheck className="h-12 w-12 text-accent mx-auto mb-2" />
            <CardTitle>Check-in nhanh chóng</CardTitle>
            <CardDescription>Đại biểu có thể check-in chỉ bằng khuôn mặt</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/checkin">
              <Button className="w-full">Bắt đầu Check-in</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center">
            <Camera className="h-12 w-12 text-accent mx-auto mb-2" />
            <CardTitle>Training hệ thống</CardTitle>
            <CardDescription>Đăng ký khuôn mặt và thông tin cá nhân</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/training">
              <Button className="w-full bg-transparent" variant="outline">
                Đăng ký Training
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center">
            <Users className="h-12 w-12 text-accent mx-auto mb-2" />
            <CardTitle>Quản lý đại biểu</CardTitle>
            <CardDescription>Xem danh sách và thông tin đại biểu</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/delegates">
              <Button className="w-full bg-transparent" variant="outline">
                Xem danh sách
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center">
            <Settings className="h-12 w-12 text-accent mx-auto mb-2" />
            <CardTitle>Lịch sử check-in</CardTitle>
            <CardDescription>Theo dõi lịch sử check-in của đại biểu</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/history">
              <Button className="w-full bg-transparent" variant="outline">
                Xem lịch sử
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="text-center">
          <Shield className="h-16 w-16 text-accent mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Bảo mật cao</h3>
          <p className="text-muted-foreground">Dữ liệu khuôn mặt được mã hóa và bảo vệ an toàn</p>
        </div>

        <div className="text-center">
          <Zap className="h-16 w-16 text-accent mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Nhận diện nhanh</h3>
          <p className="text-muted-foreground">Công nghệ AI tiên tiến cho việc nhận diện chính xác</p>
        </div>

        <div className="text-center">
          <Users className="h-16 w-16 text-accent mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Quản lý dễ dàng</h3>
          <p className="text-muted-foreground">Giao diện thân thiện, dễ sử dụng cho mọi đối tượng</p>
        </div>
      </div>
    </div>
  )
}
