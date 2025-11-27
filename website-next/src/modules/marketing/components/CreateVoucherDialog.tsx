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
import { createVoucher } from "../actions/vouchers"
import { toast } from "sonner"
import { Gift } from "lucide-react"

export function CreateVoucherDialog() {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        
        const data = {
            customerName: formData.get('customerName'),
            value: Number(formData.get('value')),
            expiryDate: formData.get('expiryDate'),
        }

        const res = await createVoucher(data)
        if (res.success) {
            toast.success(`Voucher created: ${res.code}`)
            setOpen(false)
        } else {
            toast.error("Failed to create voucher")
        }
        setLoading(false)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-ivy-primary text-white">
                    <Gift className="mr-2 h-4 w-4" /> Issue Voucher
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Issue New Gift Voucher</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="customerName">Customer Name</Label>
                        <Input id="customerName" name="customerName" placeholder="John Doe" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="value">Value ($)</Label>
                        <Input id="value" name="value" type="number" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="expiryDate">Expiry Date</Label>
                        <Input id="expiryDate" name="expiryDate" type="date" required />
                    </div>
                    <Button type="submit" className="w-full bg-ivy-primary" disabled={loading}>
                        {loading ? "Issuing..." : "Issue Voucher"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
