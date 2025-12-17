"use client"

import * as React from "react"
import { LogOut, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export function KioskExitButton() {
  const [isOpen, setIsOpen] = React.useState(false)
  const [pin, setPin] = React.useState("")
  const router = useRouter()

  const handleExit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Fetch PIN from settings or use a secure method
    if (pin === "1234") { // Default PIN for now
      toast.success("Exiting Kiosk Mode")
      router.push("/admin/dashboard")
    } else {
      toast.error("Invalid PIN")
      setPin("")
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
            variant="ghost" 
            size="icon" 
            className="fixed bottom-4 left-4 opacity-20 hover:opacity-100 transition-opacity z-50"
        >
          <Lock className="h-4 w-4" />
          <span className="sr-only">Exit Kiosk</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Exit Kiosk Mode</DialogTitle>
          <DialogDescription>
            Enter staff PIN to return to dashboard.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleExit}>
            <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="pin" className="text-right">
                PIN
                </Label>
                <Input
                id="pin"
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="col-span-3"
                autoFocus
                maxLength={4}
                />
            </div>
            </div>
            <DialogFooter>
            <Button type="submit">Unlock</Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
