"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { User, Calendar, ShoppingBag, LogOut, LayoutDashboard } from "lucide-react"
import { signOut } from "next-auth/react"

const navigation = [
  { name: "Overview", href: "/account", icon: LayoutDashboard },
  { name: "My Bookings", href: "/account/bookings", icon: Calendar },
  { name: "My Orders", href: "/account/orders", icon: ShoppingBag },
  { name: "Profile", href: "/account/profile", icon: User },
]

export function AccountSidebar() {
  const pathname = usePathname()

  return (
    <div className="w-full md:w-64 flex-shrink-0">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 bg-ivy-primary/5 border-b border-ivy-primary/10">
          <h2 className="font-playfair font-bold text-xl text-ivy-text">My Account</h2>
        </div>
        <nav className="p-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors mb-1",
                  isActive
                    ? "bg-ivy-primary text-white"
                    : "text-gray-600 hover:bg-gray-50 hover:text-ivy-primary"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </Link>
            )
          })}
          
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors mt-2"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </nav>
      </div>
    </div>
  )
}
