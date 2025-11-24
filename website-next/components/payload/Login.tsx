'use client'

import React, { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import Link from 'next/link'

export default function Login() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/admin'
  
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          // 30 days if remember me, else default (usually 2 hours or 1 day)
          expiration: formData.rememberMe ? 2592000 : undefined 
        })
      })

      const data = await res.json()

      if (res.ok && data.user) {
        toast.success('Logged in successfully')
        router.push(redirect)
        router.refresh()
      } else {
        toast.error(data.errors?.[0]?.message || 'Invalid email or password')
      }
    } catch (error) {
      console.error('Login error:', error)
      toast.error('Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFAFB] p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
             {/* Logo Placeholder or Import */}
             <div className="w-16 h-16 bg-[#0ABAB5]/10 rounded-full flex items-center justify-center text-[#0ABAB5] text-2xl font-playfair font-bold">
                IVY
             </div>
          </div>
          <h1 className="text-2xl font-playfair font-bold text-[#2B2C28] mb-2">Admin Portal</h1>
          <p className="text-gray-500 font-futura text-sm">Sign in to manage your spa</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-gray-700">Email</label>
            <input
              id="email"
              type="email"
              placeholder="admin@ivyspa.com"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#0ABAB5] focus:ring-2 focus:ring-[#0ABAB5]/20 outline-none transition-all bg-gray-50 focus:bg-white"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
            </div>
            <input
              id="password"
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#0ABAB5] focus:ring-2 focus:ring-[#0ABAB5]/20 outline-none transition-all bg-gray-50 focus:bg-white"
            />
          </div>

          <div className="flex items-center space-x-2">
            <input 
                type="checkbox" 
                id="remember" 
                checked={formData.rememberMe}
                onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-[#0ABAB5] focus:ring-[#0ABAB5] accent-[#0ABAB5] cursor-pointer"
            />
            <label htmlFor="remember" className="text-sm font-medium text-gray-600 cursor-pointer select-none">Remember me</label>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-3 bg-[#0ABAB5] hover:bg-[#099f9a] text-white font-montserrat font-semibold rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed mt-2"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        
        <div className="mt-8 text-center">
            <Link href="/" className="text-sm text-gray-400 hover:text-[#0ABAB5] transition-colors">
                ← Back to Website
            </Link>
        </div>
      </div>
    </div>
  )
}
