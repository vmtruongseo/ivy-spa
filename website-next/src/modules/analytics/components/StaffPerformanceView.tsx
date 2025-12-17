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
import { Badge } from "@/components/ui/badge"
import { getStaffPerformanceMetrics, StaffPerformanceMetric } from "../actions/staff-performance"
import { Loader2, Trophy, TrendingUp, Users } from "lucide-react"
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function StaffPerformanceView() {
    const [metrics, setMetrics] = useState<StaffPerformanceMetric[]>([])
    const [loading, setLoading] = useState(true)
    const [dateRange, setDateRange] = useState({
        start: new Date(new Date().setDate(new Date().getDate() - 30)), // Last 30 days
        end: new Date()
    })

    const { data: finance } = useSWR('/api/globals/finance-settings', fetcher);
    const currency = finance?.currency || 'CAD';

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(amount);
    };

    useEffect(() => {
        async function loadData() {
            setLoading(true)
            try {
                const data = await getStaffPerformanceMetrics(dateRange.start, dateRange.end)
                setMetrics(data)
            } catch (error) {
                console.error("Failed to load staff metrics", error)
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [dateRange])

    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
    }

    const topPerformer = metrics.length > 0 ? metrics[0] : null

    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Top Performer</CardTitle>
                        <Trophy className="h-4 w-4 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{topPerformer?.staffName || "N/A"}</div>
                        <p className="text-xs text-muted-foreground">
                            {topPerformer?.totalBookings || 0} bookings this month
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Retention Rate</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {metrics.length > 0 
                                ? (metrics.reduce((acc, m) => acc + m.retentionRate, 0) / metrics.length).toFixed(1) 
                                : 0}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Across all staff
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg CSAT Score</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {metrics.length > 0 
                                ? (metrics.reduce((acc, m) => acc + m.csatScore, 0) / metrics.length).toFixed(1) 
                                : 0}/5.0
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Based on recent reviews
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Staff Performance Ranking</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Staff Name</TableHead>
                                <TableHead className="text-right">Bookings</TableHead>
                                <TableHead className="text-right">Unique Clients</TableHead>
                                <TableHead className="text-right">Retention</TableHead>
                                <TableHead className="text-right">CSAT</TableHead>
                                <TableHead className="text-right">Revenue (Est)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {metrics.map((staff) => (
                                <TableRow key={staff.staffId}>
                                    <TableCell className="font-medium">
                                        {staff.staffName}
                                        {staff.staffId === topPerformer?.staffId && (
                                            <Badge variant="secondary" className="ml-2 bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
                                                Top
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">{staff.totalBookings}</TableCell>
                                    <TableCell className="text-right">{staff.uniqueCustomers}</TableCell>
                                    <TableCell className="text-right">{staff.retentionRate}%</TableCell>
                                    <TableCell className="text-right">{staff.csatScore}</TableCell>
                                    <TableCell className="text-right">
                                        {formatCurrency(staff.revenue)}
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
