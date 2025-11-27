"use client"

import React from 'react'
import { useTheme } from "next-themes"
import { Moon, Sun, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import PushNotificationBell from "@/components/PushNotificationBell"
import { usePathname } from 'next/navigation'
import { LanguageSwitcher } from "@/components/ui/language-switcher"

import { useSidebar } from "./SidebarProvider"

interface HeaderProps {
  userPreferences?: {
    dateFormat?: 'normal' | 'human' | null;
    language?: 'en' | 'vi' | null;
  } | null;
}

export function Header({ userPreferences }: HeaderProps) {
  const { theme, setTheme } = useTheme()
  const pathname = usePathname()
  const { toggleMobileSidebar } = useSidebar()

  // Simple breadcrumb or title logic
  const getTitle = () => {
    const parts = pathname.split('/').filter(Boolean)
    if (parts.length === 0) return "Dashboard"
    // Return the last part capitalized
    const lastPart = parts[parts.length - 1]
    return lastPart.charAt(0).toUpperCase() + lastPart.slice(1).replace(/-/g, ' ')
  }

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className="md:hidden"
          onClick={toggleMobileSidebar}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <h2 className="text-xl font-playfair font-bold text-ivy-ink capitalize">
          {getTitle()}
        </h2>
      </div>

      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="text-gray-500 hover:text-ivy-primary"
        >
          <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>

        <PushNotificationBell placement="header" userPreferences={userPreferences} />
      </div>
    </header>
  )
}
