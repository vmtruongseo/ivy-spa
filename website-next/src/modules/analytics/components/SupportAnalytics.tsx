"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare, CheckCircle2, Clock, AlertCircle } from "lucide-react"

interface SupportAnalyticsProps {
    supportStats: {
        totalSessions: number;
        resolvedSessions: number;
        resolutionRate: number;
        avgResponseTime: number;
        totalTickets: number;
        resolvedTickets: number;
    };
}

export function SupportAnalytics({ supportStats }: SupportAnalyticsProps) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Chat Sessions</CardTitle>
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{supportStats?.totalSessions || 0}</div>
                    <p className="text-xs text-muted-foreground">
                        {supportStats?.resolvedSessions || 0} resolved
                    </p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Resolution Rate</CardTitle>
                    <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{(supportStats?.resolutionRate || 0).toFixed(1)}%</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{supportStats?.avgResponseTime || 0}m</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{supportStats?.totalTickets || 0}</div>
                    <p className="text-xs text-muted-foreground">
                        {supportStats?.resolvedTickets || 0} resolved
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
