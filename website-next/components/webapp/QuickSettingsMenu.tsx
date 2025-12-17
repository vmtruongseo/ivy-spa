"use client"

import * as React from "react"
import { Settings2, Monitor, Lock, UserCheck, UserX, Clock, CalendarOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import useSWR, { mutate } from "swr"

export function QuickSettingsMenu() {
  const [showTracker, setShowTracker] = React.useState(true)
  const [staffStatus, setStaffStatus] = React.useState<'available' | 'busy' | 'away' | 'day-off'>('available')
  const router = useRouter()
  const { data: session } = useSession()
  const userEmail = session?.user?.email

  // Fetch staff record for current user
  const { data: staffData } = useSWR(
    userEmail ? `/api/staff?where[email][equals]=${userEmail}` : null,
    (url) => fetch(url).then(res => res.json())
  )
  
  const currentStaff = staffData?.docs?.[0]

  React.useEffect(() => {
    const stored = localStorage.getItem('showJourneyTracker')
    if (stored !== null) {
      setShowTracker(stored === 'true')
    }
  }, [])

  React.useEffect(() => {
    if (currentStaff) {
        // Check if status is stale (from previous day)
        const lastUpdate = currentStaff.lastStatusUpdate ? new Date(currentStaff.lastStatusUpdate) : null
        const isToday = lastUpdate ? lastUpdate.toDateString() === new Date().toDateString() : false
        
        if (isToday && currentStaff.availabilityStatus) {
            setStaffStatus(currentStaff.availabilityStatus)
        } else {
            setStaffStatus('available') // Reset to available if stale
        }
    }
  }, [currentStaff])

  const handleStatusChange = async (status: 'available' | 'busy' | 'away' | 'day-off') => {
    setStaffStatus(status) // Optimistic update
    if (currentStaff?.id) {
        try {
            await fetch(`/api/staff/${currentStaff.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    availabilityStatus: status,
                    lastStatusUpdate: new Date().toISOString()
                }),
            })
            mutate('/api/staff?limit=100') // Refresh global staff list
            mutate(`/api/staff?where[email][equals]=${userEmail}`) // Refresh local
        } catch (e) {
            console.error(e)
        }
    }
  }

  const handleTrackerChange = (checked: boolean) => {
    setShowTracker(checked)
    localStorage.setItem('showJourneyTracker', String(checked))
    // Dispatch a custom event so other components can react immediately
    window.dispatchEvent(new Event('storage-journey-tracker'))
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Settings2 className="h-5 w-5" />
          <span className="sr-only">Quick Settings</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Staff Status</h4>
            <p className="text-sm text-muted-foreground">
              Set your availability for new bookings.
            </p>
            <div className="grid grid-cols-2 gap-2">
                <Button 
                    variant={staffStatus === 'available' ? 'default' : 'outline'} 
                    size="sm" 
                    className={`${staffStatus === 'available' ? 'bg-green-600 hover:bg-green-700 text-white' : ''}`}
                    onClick={() => handleStatusChange('available')}
                >
                    <UserCheck className="w-4 h-4 mr-1" /> Free
                </Button>
                <Button 
                    variant={staffStatus === 'busy' ? 'default' : 'outline'} 
                    size="sm" 
                    className={`${staffStatus === 'busy' ? 'bg-red-600 hover:bg-red-700 text-white' : ''}`}
                    onClick={() => handleStatusChange('busy')}
                >
                    <UserX className="w-4 h-4 mr-1" /> Busy
                </Button>
                <Button 
                    variant={staffStatus === 'away' ? 'default' : 'outline'} 
                    size="sm" 
                    className={`${staffStatus === 'away' ? 'bg-yellow-500 hover:bg-yellow-600 text-white' : ''}`}
                    onClick={() => handleStatusChange('away')}
                >
                    <Clock className="w-4 h-4 mr-1" /> Away
                </Button>
                <Button 
                    variant={staffStatus === 'day-off' ? 'default' : 'outline'} 
                    size="sm" 
                    className={`${staffStatus === 'day-off' ? 'bg-gray-500 hover:bg-gray-600 text-white' : ''}`}
                    onClick={() => handleStatusChange('day-off')}
                >
                    <CalendarOff className="w-4 h-4 mr-1" /> Day Off
                </Button>
            </div>
          </div>
          <Separator />
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Interface</h4>
            <div className="flex items-center justify-between">
              <Label htmlFor="journey-tracker" className="flex flex-col gap-1">
                <span>Journey Tracker</span>
                <span className="font-normal text-xs text-muted-foreground">Show booking progress bar</span>
              </Label>
              <Switch 
                id="journey-tracker" 
                checked={showTracker} 
                onCheckedChange={handleTrackerChange} 
              />
            </div>
          </div>
          <Separator />
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Kiosk Mode</h4>
            <p className="text-sm text-muted-foreground">
              Lock this device for customer use.
            </p>
            <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/kiosk/checkin">
                    <Lock className="w-4 h-4 mr-2" /> Enter Guest Lock
                </Link>
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
