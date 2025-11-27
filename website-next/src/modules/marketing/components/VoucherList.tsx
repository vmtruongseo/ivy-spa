"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Gift, Calendar } from "lucide-react"
import { format } from "date-fns"

export function VoucherList({ vouchers }: { vouchers: any[] }) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {vouchers.map((voucher) => (
                <Card key={voucher.id} className="bg-white border-ivy-primary/20">
                    <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                        <CardTitle className="text-lg font-mono">{voucher.code}</CardTitle>
                        <Gift className="h-4 w-4 text-ivy-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex justify-between items-baseline mb-4">
                            <div className="text-sm text-gray-500">Balance</div>
                            <div className="text-2xl font-bold text-ivy-primary">
                                ${voucher.balance} <span className="text-sm text-gray-400 font-normal">/ ${voucher.value}</span>
                            </div>
                        </div>
                        
                        <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex justify-between">
                                <span>Customer:</span>
                                <span className="font-medium">{voucher.customerName}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span>Expires:</span>
                                <div className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    <span>{format(new Date(voucher.expiryDate), 'MMM dd, yyyy')}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t">
                            <Badge 
                                variant={voucher.status === 'active' ? 'default' : 'secondary'}
                                className={voucher.status === 'active' ? 'bg-green-500' : ''}
                            >
                                {voucher.status.toUpperCase()}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
