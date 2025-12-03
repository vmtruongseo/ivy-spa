"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import { toast } from "sonner"

export function SyncStaffButton() {
  const [loading, setLoading] = useState(false)

  const handleSync = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/seed/sync-staff-users', {
        method: 'POST'
      })
      const data = await res.json()

      if (res.ok) {
        toast.success(`Sync Complete: ${data.details.usersCreated} users created, ${data.details.usersExisting} existing.`)
        if (data.details.errors.length > 0) {
          toast.warning(`Some errors occurred: ${data.details.errors.length} errors. Check console.`)
          console.warn(data.details.errors)
        }
      } else {
        toast.error(data.error || 'Sync failed')
      }
    } catch (error) {
      toast.error('Failed to connect to server')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleSync} disabled={loading} variant="outline" size="sm">
      <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
      {loading ? 'Syncing...' : 'Sync Staff Users'}
    </Button>
  )
}
