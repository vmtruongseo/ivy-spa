"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { toggleCouponStatus } from "../actions/coupons"
import { toast } from "sonner"
import { TicketPercent, Users, MoreHorizontal, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function CouponList({ coupons }: { coupons: any[] }) {
    const handleToggle = async (id: string, currentStatus: boolean) => {
        const res = await toggleCouponStatus(id, !currentStatus)
        if (res.success) {
            toast.success("Status updated")
        } else {
            toast.error("Failed to update status")
        }
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {coupons.map((coupon) => (
                <Card key={coupon.id} className="relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 flex items-center gap-2">
                        <Switch 
                            checked={coupon.isActive} 
                            onCheckedChange={() => handleToggle(coupon.id, coupon.isActive)}
                        />
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-6 w-6 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => window.open(`/admin/collections/coupons/${coupon.id}`, '_blank')} className="cursor-pointer">
                                    <FileText className="mr-2 h-4 w-4" />
                                    Full Edit (CMS)
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <TicketPercent className="h-5 w-5 text-ivy-primary" />
                            {coupon.code}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-baseline gap-2 mb-4">
                            <span className="text-3xl font-bold text-ivy-primary">
                                {coupon.type === 'percentage' ? `${coupon.value}%` : `$${coupon.value}`}
                            </span>
                            <span className="text-sm text-gray-500">OFF</span>
                        </div>
                        
                        <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex justify-between">
                                <span>Min Order:</span>
                                <span className="font-medium">${coupon.minOrderValue || 0}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Usage:</span>
                                <div className="flex items-center gap-1">
                                    <Users className="h-3 w-3" />
                                    <span className="font-medium">
                                        {coupon.usedCount} / {coupon.usageLimit || '∞'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t flex gap-2">
                            <Badge variant={coupon.isActive ? "default" : "secondary"} className={coupon.isActive ? "bg-green-500" : ""}>
                                {coupon.isActive ? "Active" : "Inactive"}
                            </Badge>
                            {coupon.type === 'percentage' && (
                                <Badge variant="outline">Percentage</Badge>
                            )}
                            {coupon.type === 'fixed' && (
                                <Badge variant="outline">Fixed Amount</Badge>
                            )}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
