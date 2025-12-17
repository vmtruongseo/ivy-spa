"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { checkInStaff, checkOutStaff, getTodayAttendanceStatus, getLocations } from "../actions/attendance"
import { Loader2, Clock, LogOut, CheckCircle2, MapPin } from "lucide-react"
import { toast } from "sonner"
import { useSession } from "next-auth/react"
import { cn } from "@/lib/utils"

export function StaffAttendanceClock() {
    const { data: session } = useSession()
    const [status, setStatus] = useState<'loading' | 'not-checked-in' | 'checked-in' | 'checked-out'>('loading')
    const [loading, setLoading] = useState(false)
    const [currentTime, setCurrentTime] = useState<string>("")
    const [locations, setLocations] = useState<{id: string, name: string}[]>([])
    const [selectedLocation, setSelectedLocation] = useState<string>("")

    useEffect(() => {
        getLocations().then(setLocations).catch(console.error)
        
        // Clock tick
        const timer = setInterval(() => {
            setCurrentTime(new Date().toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                second: '2-digit',
                hour12: true 
            }))
        }, 1000)
        
        return () => clearInterval(timer)
    }, [])

    useEffect(() => {
        if (session?.user?.id) {
            loadStatus()
        }
    }, [session?.user?.id])

    async function loadStatus() {
        if (!session?.user?.id) return
        try {
            const s = await getTodayAttendanceStatus(session.user.id)
            setStatus(s as any)
        } catch (error) {
            console.error(error)
        }
    }

    async function handleCheckIn() {
        if (!session?.user?.id) return
        if (!selectedLocation) {
            toast.error("Please select a location")
            return
        }
        setLoading(true)
        try {
            await checkInStaff(session.user.id, selectedLocation)
            setStatus('checked-in')
            toast.success("Checked in successfully")
        } catch (error: any) {
            toast.error(error.message || "Failed to check in")
        } finally {
            setLoading(false)
        }
    }

    async function handleCheckOut() {
        if (!session?.user?.id) return
        setLoading(true)
        try {
            await checkOutStaff(session.user.id)
            setStatus('checked-out')
            toast.success("Checked out successfully")
        } catch (error: any) {
            toast.error(error.message || "Failed to check out")
        } finally {
            setLoading(false)
        }
    }

    if (status === 'loading') {
        return (
            <Card className="w-full max-w-sm mx-auto">
                <CardContent className="p-6 flex justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="w-full max-w-sm mx-auto border-t-4 border-t-primary shadow-md">
            <CardHeader className="pb-2 text-center">
                <CardTitle className="text-lg font-medium text-muted-foreground">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </CardTitle>
                <div className="text-4xl font-bold tracking-tight font-mono text-primary mt-2">
                    {currentTime || "--:--:--"}
                </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
                {status === 'not-checked-in' && (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                                <MapPin className="w-3 h-3" /> Work Location
                            </label>
                            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select location..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {locations.map(loc => (
                                        <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <Button 
                            onClick={handleCheckIn} 
                            disabled={loading || !selectedLocation} 
                            className="w-full h-12 text-lg gap-2 shadow-lg hover:shadow-xl transition-all"
                        >
                            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Clock className="h-5 w-5" />}
                            Clock In
                        </Button>
                    </div>
                )}

                {status === 'checked-in' && (
                    <div className="space-y-4">
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900 rounded-lg p-3 text-center">
                            <div className="text-green-600 dark:text-green-400 font-medium flex items-center justify-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                Currently Working
                            </div>
                        </div>
                        <Button 
                            onClick={handleCheckOut} 
                            disabled={loading} 
                            variant="destructive"
                            className="w-full h-12 text-lg gap-2 shadow-lg hover:shadow-xl transition-all"
                        >
                            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogOut className="h-5 w-5" />}
                            Clock Out
                        </Button>
                    </div>
                )}

                {status === 'checked-out' && (
                    <div className="text-center space-y-3 py-2">
                        <div className="mx-auto w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                            <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg">Shift Complete</h3>
                            <p className="text-sm text-muted-foreground">Have a great rest!</p>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
