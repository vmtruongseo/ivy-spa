"use client"

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { QrCode, Phone, ChevronRight, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default function KioskCheckInPage() {
  const router = useRouter()
  const [method, setMethod] = useState<'phone' | 'qr'>('phone')
  const [phone, setPhone] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!phone) return

    setIsLoading(true)
    
    // Simulate API call
    setTimeout(() => {
        setIsLoading(false)
        // Mock success
        if (phone === '0909000000') {
            toast.success("Welcome back, Ms. Lan!")
            // Redirect to Consent or Welcome screen
            // router.push('/kiosk/welcome') 
        } else {
            toast.error("Booking not found. Please check your number.")
        }
    }, 1500)
  }

  return (
    <div className="w-full max-w-md animate-in fade-in zoom-in duration-500">
      <Card className="border-none shadow-2xl bg-white/90 backdrop-blur">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="mx-auto w-16 h-16 rounded-full bg-ivy-primary/10 flex items-center justify-center mb-2">
             <QrCode className="w-8 h-8 text-ivy-primary" />
          </div>
          <CardTitle className="font-playfair text-3xl text-ivy-primary">Self Check-in</CardTitle>
          <CardDescription className="text-lg">
            Please enter your phone number or scan your booking QR code.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-6">
            <Button 
                variant={method === 'phone' ? 'default' : 'outline'} 
                className="flex-1 h-12 text-lg"
                onClick={() => setMethod('phone')}
            >
                <Phone className="mr-2 h-5 w-5" /> Phone
            </Button>
            <Button 
                variant={method === 'qr' ? 'default' : 'outline'} 
                className="flex-1 h-12 text-lg"
                onClick={() => setMethod('qr')}
            >
                <QrCode className="mr-2 h-5 w-5" /> Scan QR
            </Button>
          </div>

          {method === 'phone' ? (
              <form onSubmit={handleCheckIn} className="space-y-6">
                <div className="space-y-2">
                    <Input 
                        type="tel" 
                        placeholder="0909 xxx xxx" 
                        className="h-16 text-2xl text-center tracking-widest"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        autoFocus
                    />
                </div>
                <Button 
                    type="submit" 
                    className="w-full h-14 text-xl font-montserrat uppercase tracking-wider"
                    disabled={isLoading || phone.length < 9}
                >
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : null}
                    Check In <ChevronRight className="ml-2" />
                </Button>
              </form>
          ) : (
              <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                  <p className="text-gray-500">Camera Preview Placeholder</p>
              </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
