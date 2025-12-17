"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { getCustomerSegments, CustomerSegmentData } from "../actions/customer-segments"
import { Loader2, Users } from "lucide-react"
import useSWR from 'swr';

const COLORS = ['#0ABAB5', '#BF9850', '#FF8042', '#0088FE', '#8884d8'];

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function CustomerSegmentsView() {
    const [data, setData] = useState<CustomerSegmentData[]>([])
    const [loading, setLoading] = useState(true)

    const { data: finance } = useSWR('/api/globals/finance-settings', fetcher);
    const currency = finance?.currency || 'CAD';

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(amount);
    };

    useEffect(() => {
        async function loadData() {
            setLoading(true)
            try {
                const segments = await getCustomerSegments()
                setData(segments)
            } catch (error) {
                console.error("Failed to load segments", error)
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
        <div className="grid gap-4 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-primary" />
                        Customer Segmentation
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data.map(d => ({ ...d }))}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="count"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Segment Insights</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {data.map((segment, index) => (
                            <div key={segment.segment} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                    <span className="font-medium">{segment.segment}</span>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold">{segment.count} ({segment.percentage}%)</div>
                                    <div className="text-xs text-muted-foreground">
                                        Avg Spend: {formatCurrency(segment.avgSpend)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
