"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createCoupon } from "../actions/coupons"
import { toast } from "sonner"
import { Plus } from "lucide-react"

export function CreateCouponDialog() {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        
        const data = {
            code: formData.get('code'),
            type: formData.get('type'),
            value: Number(formData.get('value')),
            minOrderValue: Number(formData.get('minOrderValue')),
            usageLimit: Number(formData.get('usageLimit')),
            isActive: true,
        }

        const res = await createCoupon(data)
        if (res.success) {
            toast.success("Coupon created")
            setOpen(false)
        } else {
            toast.error("Failed to create coupon")
        }
        setLoading(false)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-ivy-primary text-white">
                    <Plus className="mr-2 h-4 w-4" /> New Coupon
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create New Coupon</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="code">Coupon Code</Label>
                        <Input id="code" name="code" placeholder="SUMMER2025" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="type">Type</Label>
                            <Select name="type" defaultValue="percentage">
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                                    <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="value">Value</Label>
                            <Input id="value" name="value" type="number" required />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="minOrderValue">Min Order Value</Label>
                            <Input id="minOrderValue" name="minOrderValue" type="number" defaultValue="0" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="usageLimit">Usage Limit</Label>
                            <Input id="usageLimit" name="usageLimit" type="number" placeholder="Unlimited" />
                        </div>
                    </div>
                    <Button type="submit" className="w-full bg-ivy-primary" disabled={loading}>
                        {loading ? "Creating..." : "Create Coupon"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
