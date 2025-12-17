"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area } from 'recharts'
import { getRevenueForecast, ForecastData } from "../actions/forecasting"
import { Loader2, TrendingUp } from "lucide-react"
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function RevenueForecastChart() {
    const [data, setData] = useState<ForecastData[]>([])
    const [loading, setLoading] = useState(true)

    const { data: finance } = useSWR('/api/globals/finance-settings', fetcher);
    const currency = finance?.currency || 'CAD';

    useEffect(() => {
        async function loadData() {
            setLoading(true)
            try {
                const forecast = await getRevenueForecast(30)
                setData(forecast)
            } catch (error) {
                console.error("Failed to load forecast", error)
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [])

    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
    }

    return (
        <Card className="col-span-4">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Revenue Forecast (Next 30 Days)
                </CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
                <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                            <XAxis 
                                dataKey="date" 
                                tickFormatter={(str) => new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            />
                            <YAxis 
                                tickFormatter={(val) => new Intl.NumberFormat('en-US', { notation: "compact", compactDisplay: "short" }).format(val)}
                            />
                            <Tooltip 
                                formatter={(value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(value)}
                                labelFormatter={(label) => new Date(label).toLocaleDateString()}
                            />
                            <Legend />
                            {/* Confidence Interval Area */}
                            <defs>
                                <linearGradient id="colorConfidence" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.2}/>
                                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            {/* We need to structure data to have range for Area, but simple Line is fine for MVP */}
                            <Line 
                                type="monotone" 
                                dataKey="predictedValue" 
                                name="Projected Revenue" 
                                stroke="#0ABAB5" 
                                strokeWidth={2} 
                                dot={false} 
                            />
                            <Line 
                                type="monotone" 
                                dataKey="upperBound" 
                                name="Upper Bound" 
                                stroke="#82ca9d" 
                                strokeDasharray="3 3" 
                                strokeWidth={1} 
                                dot={false} 
                            />
                            <Line 
                                type="monotone" 
                                dataKey="lowerBound" 
                                name="Lower Bound" 
                                stroke="#8884d8" 
                                strokeDasharray="3 3" 
                                strokeWidth={1} 
                                dot={false} 
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-4 text-sm text-muted-foreground text-center">
                    * Projection based on 90-day historical moving average. Actual results may vary.
                </div>
            </CardContent>
        </Card>
    )
}
