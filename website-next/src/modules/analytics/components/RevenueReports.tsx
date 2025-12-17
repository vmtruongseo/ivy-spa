"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts'
import { RevenueForecastChart } from "./RevenueForecastChart"

interface RevenueReportsProps {
    revenueData: {
        dailyData: any[];
        totalRevenue: number;
        growth: number;
        serviceRevenue: number;
        productRevenue: number;
    };
    currencyCode: string;
}

export function RevenueReports({ revenueData, currencyCode }: RevenueReportsProps) {
    return (
        <div className="space-y-4">
            <Card className="col-span-4">
                <CardHeader>
                    <CardTitle>Revenue Overview</CardTitle>
                </CardHeader>
                <CardContent className="pl-2">
                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={revenueData.dailyData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip formatter={(value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode }).format(value)} />
                                <Line type="monotone" dataKey="value" stroke="#0ABAB5" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
            <RevenueForecastChart />
        </div>
    )
}
