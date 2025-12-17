"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { getMyPayslips, generatePayslip } from "../actions/payroll"
import { Payroll } from "@/payload-types"
import { formatCurrency } from "@/lib/utils" // Assuming this exists, or I'll use Intl
import { Loader2, Download } from "lucide-react"

export function PayrollDashboard() {
    const { data: session } = useSession()
    const [payslips, setPayslips] = useState<Payroll[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [selectedPeriod, setSelectedPeriod] = useState(new Date().toISOString().slice(0, 7)) // YYYY-MM

    const isManager = session?.user?.role === 'admin' || session?.user?.role === 'manager'

    useEffect(() => {
        if (session?.user?.id) {
            loadPayslips()
        }
    }, [session])

    async function loadPayslips() {
        if (!session?.user?.id) return
        setIsLoading(true)
        try {
            const data = await getMyPayslips(session.user.id)
            setPayslips(data)
        } catch (error) {
            toast.error("Failed to load payslips")
        } finally {
            setIsLoading(false)
        }
    }

    async function handleGenerate() {
        if (!session?.user?.id) return
        try {
            const res = await generatePayslip(session.user.id, selectedPeriod)
            if (res.success) {
                toast.success("Payslip generated")
                loadPayslips()
            } else {
                toast.error(res.message)
            }
        } catch (error) {
            toast.error("Failed to generate payslip")
        }
    }

    const formatMoney = (amount: number | null | undefined) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0)
    }

    return (
        <Card className="w-full">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>My Payslips</CardTitle>
                {/* For demo purposes, allow self-generation */}
                <div className="flex gap-2 items-center">
                    <div className="flex items-center gap-2 border rounded-md px-3 py-1 bg-background">
                        <span className="text-sm text-muted-foreground">Period:</span>
                        <input 
                            type="month" 
                            className="bg-transparent border-none focus:ring-0 text-sm"
                            value={selectedPeriod}
                            onChange={(e) => setSelectedPeriod(e.target.value)}
                        />
                    </div>
                    <Button onClick={handleGenerate} size="sm" className="gap-2">
                        <Download className="w-4 h-4" />
                        Generate
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Period</TableHead>
                                <TableHead>Base Salary</TableHead>
                                <TableHead>Commission</TableHead>
                                <TableHead>Tips</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {payslips.map((slip) => (
                                <TableRow key={slip.id}>
                                    <TableCell className="font-medium">{slip.period}</TableCell>
                                    <TableCell>{formatMoney(slip.baseSalary)}</TableCell>
                                    <TableCell>{formatMoney(slip.commissionAmount)}</TableCell>
                                    <TableCell>{formatMoney(slip.tipsAmount)}</TableCell>
                                    <TableCell className="text-right font-bold">{formatMoney(slip.totalSalary)}</TableCell>
                                    <TableCell>
                                        <Badge variant={slip.status === 'paid' ? 'default' : 'outline'}>
                                            {slip.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="icon">
                                            <Download className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {payslips.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                        No payslips found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    )
}
