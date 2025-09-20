"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Camera, Users, UserCheck, Settings, Home } from "lucide-react"

const navigation = [
  {
    name: "Trang chủ",
    href: "/",
    icon: Home,
  },
  {
    name: "Check-in",
    href: "/checkin",
    icon: UserCheck,
  },
  {
    name: "Training",
    href: "/training",
    icon: Camera,
  },
  {
    name: "Quản lý đại biểu",
    href: "/delegates",
    icon: Users,
  },
  {
    name: "Lịch sử check-in",
    href: "/history",
    icon: Settings,
  },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <h1 className="text-xl font-bold text-primary">Hệ thống nhận diện khuôn mặt</h1>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {navigation.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors",
                      pathname === item.href
                        ? "border-accent text-accent"
                        : "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
                    )}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {item.name}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
