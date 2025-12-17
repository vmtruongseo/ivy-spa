"use client"

import React, { useState, useEffect } from 'react'
import { Settings2, Lock, Activity, LayoutDashboard, UserCircle, Coffee } from 'lucide-react'
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export function QuickSettingsMenu() {
  const router = useRouter()
  const [staffStatus, setStaffStatus] = useState('available')
  const [showJourneyTracker, setShowJourneyTracker] = useState(true)
  const [isCompact, setIsCompact] = useState(false)
  const [aiEnabled, setAiEnabled] = useState(true)

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedTracker = localStorage.getItem('ivy_pref_showJourneyTracker')
    if (savedTracker !== null) setShowJourneyTracker(savedTracker === 'true')

    const savedCompact = localStorage.getItem('ivy_pref_isCompact')
    if (savedCompact !== null) setIsCompact(savedCompact === 'true')
  }, [])

  // Handlers
  const handleStatusChange = (value: string) => {
    setStaffStatus(value)
    // TODO: Call API to update user status
    toast.success(`Status updated to ${value}`)
  }

  const handleTrackerToggle = (checked: boolean) => {
    setShowJourneyTracker(checked)
    localStorage.setItem('ivy_pref_showJourneyTracker', String(checked))
    // Dispatch custom event for other components to listen
    window.dispatchEvent(new Event('ivy_pref_change'))
  }

  const handleCompactToggle = (checked: boolean) => {
    setIsCompact(checked)
    localStorage.setItem('ivy_pref_isCompact', String(checked))
    document.body.classList.toggle('compact-mode', checked)
  }

  const enterKioskMode = () => {
    if (confirm("Enter Kiosk Mode? This will lock the interface.")) {
      router.push('/kiosk/checkin')
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="text-gray-500 hover:text-ivy-primary">
          <Settings2 className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 mr-4" align="end">
        <div className="grid gap-4">
          {/* Section 1: Staff Status */}
          <div className="space-y-2">
            <h4 className="font-medium leading-none flex items-center gap-2">
              <UserCircle className="h-4 w-4" /> Quick Status
            </h4>
            <Select value={staffStatus} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="available">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" /> Available
                  </div>
                </SelectItem>
                <SelectItem value="busy">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-red-500" /> Busy / DND
                  </div>
                </SelectItem>
                <SelectItem value="away">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-yellow-500" /> Away (1h)
                  </div>
                </SelectItem>
                <SelectItem value="off">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-gray-500" /> Off Duty
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Section 2: Interface Preferences */}
          <div className="space-y-3">
            <h4 className="font-medium leading-none flex items-center gap-2">
              <LayoutDashboard className="h-4 w-4" /> Interface
            </h4>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="journey-tracker" className="flex flex-col gap-1">
                <span>Journey Tracker</span>
                <span className="text-xs text-muted-foreground">Show booking progress bar</span>
              </Label>
              <Switch 
                id="journey-tracker" 
                checked={showJourneyTracker} 
                onCheckedChange={handleTrackerToggle} 
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="compact-mode" className="flex flex-col gap-1">
                <span>Compact Mode</span>
                <span className="text-xs text-muted-foreground">Denser lists & tables</span>
              </Label>
              <Switch 
                id="compact-mode" 
                checked={isCompact} 
                onCheckedChange={handleCompactToggle} 
              />
            </div>
          </div>

          <Separator />

          {/* Section 3: Operational Tools */}
          <div className="space-y-3">
            <h4 className="font-medium leading-none flex items-center gap-2">
              <Activity className="h-4 w-4" /> Operations
            </h4>

            <div className="flex items-center justify-between">
              <Label htmlFor="ai-pilot">AI Auto-Pilot</Label>
              <Switch 
                id="ai-pilot" 
                checked={aiEnabled} 
                onCheckedChange={setAiEnabled} 
              />
            </div>

            <Button 
              variant="outline" 
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={enterKioskMode}
            >
              <Lock className="mr-2 h-4 w-4" />
              Enter Guest Kiosk Mode
            </Button>
          </div>
          
          {/* Footer: System Status */}
          <div className="bg-muted/50 -mx-4 -mb-4 p-3 mt-2 text-xs text-muted-foreground flex justify-between items-center">
             <span>System: <span className="text-green-600 font-medium">Online</span></span>
             <span>v2.5.0</span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
