"use client"

import { useState, useEffect } from "react"
import { signIn, getSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import Link from "next/link"
import { syncPayloadSession } from "@/actions/auth-sync"

const DEMO_USERS = [
  { label: 'Admin', email: 'admin@ivyspa.com', role: 'admin' },
  { label: 'Manager', email: 'manager@ivyspa.com', role: 'branch-manager' },
  { label: 'Reception', email: 'reception@ivyspa.com', role: 'receptionist' },
  { label: 'Staff', email: 'staff@ivyspa.com', role: 'staff' },
  { label: 'Therapist', email: 'therapist@ivyspa.com', role: 'therapist' },
  { label: 'Customer', email: 'customer@ivyspa.com', role: 'customer' },
]

export function LoginForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })

  useEffect(() => {
    const savedEmail = localStorage.getItem("rememberedEmail")
    if (savedEmail) {
      setFormData(prev => ({ ...prev, email: savedEmail }))
      setRememberMe(true)
    }
  }, [])

  const performLogin = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        toast.error("Invalid email or password")
      } else {
        toast.success("Logged in successfully")
        
        // Sync Payload Cookie
        await syncPayloadSession()
        
        // Check session to determine redirect
        const session = await getSession()
        const roles = (session?.user as any)?.roles || []
        
        if (roles.includes('super-admin') || roles.includes('admin') || roles.includes('branch-manager') || roles.includes('staff')) {
          router.push("/webapp/dashboard")
        } else {
          router.push("/account")
        }
        
        router.refresh()
      }
    } catch (error) {
      toast.error("Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (rememberMe) {
      localStorage.setItem("rememberedEmail", formData.email)
    } else {
      localStorage.removeItem("rememberedEmail")
    }

    await performLogin(formData.email, formData.password)
  }

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-xl shadow-lg border border-gray-100">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-playfair font-bold text-ivy-text mb-2">Welcome Back</h1>
        <p className="text-gray-500 font-futura">Sign in to manage your appointments</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="h-12"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
          </div>
          <Input
            id="password"
            type="password"
            required
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="h-12"
          />
        </div>

        <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
                <input 
                    type="checkbox" 
                    id="remember" 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-ivy-primary focus:ring-ivy-primary accent-[#0ABAB5]"
                />
                <label htmlFor="remember" className="text-sm font-medium text-gray-600 cursor-pointer select-none">Remember me</label>
            </div>
            <Link 
              href="/forgot-password" 
              className="text-sm text-ivy-primary hover:underline font-medium"
            >
              Forgot password?
            </Link>
        </div>

        <Button 
          type="submit" 
          className="w-full h-12 bg-ivy-primary hover:bg-ivy-primary/90 text-white font-montserrat font-semibold text-lg"
          disabled={isLoading}
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </Button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-gray-500">Or continue with</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" type="button" onClick={() => signIn("google")} className="h-11">
            Google
          </Button>
          <Button variant="outline" type="button" onClick={() => signIn("facebook")} className="h-11">
            Facebook
          </Button>
        </div>

        <div className="text-center mt-6 text-sm text-gray-600">
          Don't have an account?{" "}
          <Link href="/register" className="text-ivy-primary font-semibold hover:underline">
            Sign up
          </Link>
        </div>

        {/* Quick Role Switcher (Dev Only) */}
        <div className="mt-8 pt-6 border-t border-gray-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 text-center">
                Dev Mode: Quick Login
            </p>
            <div className="grid grid-cols-2 gap-2">
                {DEMO_USERS.map((user) => (
                    <Button
                        key={user.role}
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-xs border border-dashed border-gray-300 text-gray-500 hover:text-ivy-primary hover:border-ivy-primary hover:bg-ivy-primary/5 h-auto py-2"
                        onClick={() => performLogin(user.email, 'password123')}
                        disabled={isLoading}
                    >
                        <div className="flex flex-col items-center gap-1">
                            <span className="font-semibold">{user.label}</span>
                            <span className="text-[10px] opacity-70">{user.email}</span>
                        </div>
                    </Button>
                ))}
            </div>
        </div>
      </form>
    </div>
  )
}
