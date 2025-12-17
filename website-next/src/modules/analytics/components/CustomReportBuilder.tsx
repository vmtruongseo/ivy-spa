"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { DatePicker } from "@/components/ui/date-picker"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Download } from "lucide-react"
import { generateCustomReport } from "@/modules/analytics/actions/custom-report"
import { toast } from "sonner"

const METRICS = [
    { id: "totalRevenue", label: "Total Revenue" },
    { id: "serviceRevenue", label: "Service Revenue" },
    { id: "productRevenue", label: "Product Revenue" },
    { id: "bookingsCount", label: "Total Bookings" },
    { id: "newCustomers", label: "New Customers" },
]

const DIMENSIONS = [
    { id: "day", label: "Date (Daily)" },
    { id: "month", label: "Date (Monthly)" },
    { id: "staff", label: "Staff Member" },
    { id: "location", label: "Location" },
    { id: "serviceCategory", label: "Service Category" },
]

export function CustomReportBuilder() {
    const [startDate, setStartDate] = useState<Date | undefined>(new Date(new Date().setMonth(new Date().getMonth() - 1)))
    const [endDate, setEndDate] = useState<Date | undefined>(new Date())
    const [selectedMetrics, setSelectedMetrics] = useState<string[]>(["totalRevenue"])
    const [groupBy, setGroupBy] = useState<string>("day")
    const [isLoading, setIsLoading] = useState(false)
    const [reportData, setReportData] = useState<any[] | null>(null)

    const handleMetricToggle = (metricId: string) => {
        setSelectedMetrics(prev => 
            prev.includes(metricId) 
                ? prev.filter(id => id !== metricId)
                : [...prev, metricId]
        )
    }

    const handleGenerate = async () => {
        if (!startDate || !endDate) {
            toast.error("Please select a date range")
            return
        }
        if (selectedMetrics.length === 0) {
            toast.error("Please select at least one metric")
            return
        }

        setIsLoading(true)
        try {
            const data = await generateCustomReport({
                startDate,
                endDate,
                metrics: selectedMetrics,
                groupBy
            })
            setReportData(data)
            toast.success("Report generated successfully")
        } catch (error) {
            console.error(error)
            toast.error("Failed to generate report")
        } finally {
            setIsLoading(false)
        }
    }

    const formatValue = (value: number, metric: string) => {
        if (metric.includes("Revenue")) {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'CAD' }).format(value)
        }
        return value
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Report Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label>Date Range</Label>
                            <div className="flex gap-2">
                                <DatePicker date={startDate} setDate={setStartDate} />
                                <span className="self-center text-muted-foreground">to</span>
                                <DatePicker date={endDate} setDate={setEndDate} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Group By</Label>
                            <Select value={groupBy} onValueChange={setGroupBy}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {DIMENSIONS.map(dim => (
                                        <SelectItem key={dim.id} value={dim.id}>{dim.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Metrics</Label>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            {METRICS.map(metric => (
                                <div key={metric.id} className="flex items-center space-x-2">
                                    <Checkbox 
                                        id={metric.id} 
                                        checked={selectedMetrics.includes(metric.id)}
                                        onCheckedChange={() => handleMetricToggle(metric.id)}
                                    />
                                    <label 
                                        htmlFor={metric.id} 
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                    >
                                        {metric.label}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button onClick={handleGenerate} disabled={isLoading} className="bg-ivy-primary hover:bg-ivy-primary/90">
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                "Generate Report"
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {reportData && (
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Report Results</CardTitle>
                        <Button variant="outline" size="sm">
                            <Download className="mr-2 h-4 w-4" />
                            Export CSV
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>{DIMENSIONS.find(d => d.id === groupBy)?.label}</TableHead>
                                        {selectedMetrics.map(metricId => (
                                            <TableHead key={metricId} className="text-right">
                                                {METRICS.find(m => m.id === metricId)?.label}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {reportData.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={selectedMetrics.length + 1} className="text-center h-24">
                                                No data found for the selected criteria.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        reportData.map((row, i) => (
                                            <TableRow key={i}>
                                                <TableCell className="font-medium">{row.label}</TableCell>
                                                {selectedMetrics.map(metricId => (
                                                    <TableCell key={metricId} className="text-right">
                                                        {formatValue(row[metricId], metricId)}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
