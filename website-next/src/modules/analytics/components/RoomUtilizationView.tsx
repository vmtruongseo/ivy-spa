"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { getRoomUtilizationMetrics, RoomUtilizationMetric } from "../actions/room-utilization"
import { Loader2, DoorOpen, Clock } from "lucide-react"

export function RoomUtilizationView() {
    const [metrics, setMetrics] = useState<RoomUtilizationMetric[]>([])
    const [loading, setLoading] = useState(true)
    const [dateRange, setDateRange] = useState({
        start: new Date(new Date().setDate(new Date().getDate() - 7)), // Last 7 days
        end: new Date()
    })

    useEffect(() => {
        async function loadData() {
            setLoading(true)
            try {
                const data = await getRoomUtilizationMetrics(dateRange.start, dateRange.end)
                setMetrics(data)
            } catch (error) {
                console.error("Failed to load room metrics", error)
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [dateRange])

    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
    }

    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
                        <DoorOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{metrics.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Utilization</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {metrics.length > 0 
                                ? (metrics.reduce((acc, m) => acc + m.utilizationRate, 0) / metrics.length).toFixed(1) 
                                : 0}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Based on 12h operational day
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Room Utilization (Last 7 Days)</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Room Name</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead className="text-right">Booked Hours</TableHead>
                                <TableHead className="text-right">Utilization</TableHead>
                                <TableHead className="w-[200px]">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {metrics.map((room) => (
                                <TableRow key={room.roomId}>
                                    <TableCell className="font-medium">{room.roomName}</TableCell>
                                    <TableCell>{room.locationName}</TableCell>
                                    <TableCell className="text-right">{room.bookedHours}h</TableCell>
                                    <TableCell className="text-right">{room.utilizationRate}%</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Progress value={room.utilizationRate} className="h-2" />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
