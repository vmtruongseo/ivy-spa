"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Gift, MoreHorizontal, FileText } from "lucide-react"
import { createVoucher } from "@/actions/marketing"
import { formatCurrency } from "@/lib/utils"
import { format } from "date-fns"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function GiftVouchersList({ initialData }: { initialData: any[] }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const result = await createVoucher(formData)
    if (result.success) {
      setOpen(false)
      toast.success("Voucher issued")
    } else {
      toast.error(result.error)
    }
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2">
              <Plus size={18} />
              Issue Voucher
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Issue Gift Voucher</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="code">Voucher Code</Label>
                <Input id="code" name="code" required placeholder="GV-2025-001" className="uppercase" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="value">Value</Label>
                <Input id="value" name="value" type="number" required min="0" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="customerName">Customer Name</Label>
                <Input id="customerName" name="customerName" required placeholder="John Doe" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="expiryDate">Expiry Date</Label>
                <Input id="expiryDate" name="expiryDate" type="date" required />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={loading}>
                  {loading ? "Issuing..." : "Issue Voucher"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm">
        <CardContent className="p-0">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Code</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Value</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Balance</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Expiry</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {initialData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No vouchers found</td>
                </tr>
              ) : (
                initialData.map((voucher) => (
                  <tr key={voucher.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">{voucher.code}</td>
                    <td className="px-6 py-4 text-gray-600">{voucher.customerName}</td>
                    <td className="px-6 py-4 text-right text-gray-600">{formatCurrency(voucher.value)}</td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">{formatCurrency(voucher.balance)}</td>
                    <td className="px-6 py-4 text-gray-600 pl-8">
                      {voucher.expiryDate ? format(new Date(voucher.expiryDate), 'dd/MM/yyyy') : 'No expiry'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Badge variant="outline" className={
                          voucher.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' :
                          voucher.status === 'redeemed' ? 'bg-gray-100 text-gray-500 border-gray-200' :
                          'bg-red-50 text-red-700 border-red-200'
                      }>
                          {voucher.status?.toUpperCase() || 'UNKNOWN'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => window.open(`/admin/collections/vouchers/${voucher.id}`, '_blank')} className="cursor-pointer">
                            <FileText className="mr-2 h-4 w-4" />
                            Full Edit (CMS)
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
