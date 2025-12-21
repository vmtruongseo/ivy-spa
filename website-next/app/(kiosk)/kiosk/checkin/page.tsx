"use client"

import React from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import QuickCheckIn from '@/modules/sales/components/POS/QuickCheckIn'
import useSWR from 'swr'
import { NFCProvider } from '@/modules/nfc/providers/NFCProvider'
import { ArrowLeft, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useKioskLocation } from '@/hooks/useKioskLocation'
import LocationSelector from '@/modules/sales/components/POS/LocationSelector'
import WalkInCustomerModal from '@/modules/sales/components/POS/WalkInCustomerModal'
import { useState } from 'react'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function KioskCheckInPage() {
  const router = useRouter()
  // Retrieve module config to check for NFC support if needed, defaulting to enabled for Kiosk
  const { data: moduleConfig } = useSWR('/api/globals/module-config', fetcher)
  const { location, setLocation, clearLocation, isInitialized } = useKioskLocation()
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false)
  const [walkInPhone, setWalkInPhone] = useState('')

  const handleCheckIn = (identifier: string, type: 'phone' | 'qr' | 'nfc') => {
    console.log('Kiosk Check-in:', identifier, type)
    if (type === 'nfc') {
      // Assume component verified it.
      toast.success("Identity Verified")
    }
  }

  return (
    <NFCProvider>
      <div className="relative flex flex-col items-center justify-center min-h-screen bg-slate-50">
        {/* Back Button */}
        <div className="absolute top-8 left-8 z-10">
          <Button
            variant="outline"
            size="lg"
            className="bg-white/80 backdrop-blur border-none shadow-sm hover:bg-white text-slate-600 font-medium"
            onClick={() => router.push('/kiosk')}
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Home
          </Button>
        </div>

        {/* Location Indicator/Changer */}
        {location && (
          <div className="absolute top-8 right-8 z-10">
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-500 hover:text-ivy-primary bg-white/50 backdrop-blur-sm"
              onClick={clearLocation}
            >
              <MapPin className="w-3 h-3 mr-1" />
              {location.name} (Change)
            </Button>
          </div>
        )}

        {/* Content Container */}
        <div className="w-full max-w-5xl h-[90vh] flex items-center justify-center p-4">
          <QuickCheckIn
            onCheckIn={handleCheckIn}
            onCreateWalkIn={(phone) => {
              setWalkInPhone(phone);
              setIsWalkInModalOpen(true);
            }}
            enableNFC={true}
            filterCheckIn={true}
            defaultLocationId={location?.id}
            className="max-w-3xl shadow-xl"
          />
        </div>

        <LocationSelector
          open={isInitialized && !location}
          onSelect={setLocation}
        />

        {isWalkInModalOpen && (
          <WalkInCustomerModal
            isOpen={isWalkInModalOpen}
            onClose={() => setIsWalkInModalOpen(false)}
            initialPhone={walkInPhone}
            onSuccess={(customer) => {
              toast.success("Welcome " + customer.name);
              // Perhaps trigger check-in or booking flow here?
              // For now just close.
              setIsWalkInModalOpen(false);
            }}
          />
        )}
      </div>
    </NFCProvider>
  )
}
