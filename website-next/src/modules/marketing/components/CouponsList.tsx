"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, Edit, MoreHorizontal, FileText, Sparkles } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { createCoupon, deleteCoupon } from "@/actions/marketing"
import { formatCurrency } from "@/lib/utils"
import { format } from "date-fns"
import { toast } from "sonner"
import Link from "next/link"

import { ControlBar } from "@/components/webapp/ControlBar"
import { Checkbox } from "@/components/ui/checkbox"

export default function CouponsList({ initialData }: { initialData: any[] }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const handleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const result = await createCoupon(formData)
    if (result.success) {
      setOpen(false)
      toast.success("Coupon created")
    } else {
      toast.error(result.error)
    }
    setLoading(false)
  }

  const handleDelete = async (id: string) => {
      if(!confirm("Are you sure?")) return;
      const result = await deleteCoupon(id);
      if (result.success) {
          toast.success("Coupon deleted");
      } else {
          toast.error("Failed to delete");
      }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <ControlBar 
            currentView={viewMode}
            onViewChange={setViewMode}
            selectedCount={selectedIds.length}
            onBulkAction={(action) => console.log(action, selectedIds)}
            placeholder="Search coupons..."
            sortOptions={[
                { label: "Newest", value: "newest" },
                { label: "Expiry Date", value: "expiry" },
            ]}
            filterOptions={[
                { label: "Active", value: "active" },
                { label: "Expired", value: "expired" },
            ]}
        />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2 shrink-0">
              <Plus size={18} />
              Create Coupon
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Coupon</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="code">Coupon Code</Label>
                <Input id="code" name="code" required placeholder="SUMMER2025" className="uppercase" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="type">Discount Type</Label>
                <Select name="type" defaultValue="percentage">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="value">Value</Label>
                <Input id="value" name="value" type="number" required min="0" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="expiryDate">Expiry Date</Label>
                <Input id="expiryDate" name="expiryDate" type="date" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="usageLimit">Usage Limit (0 for unlimited)</Label>
                <Input id="usageLimit" name="usageLimit" type="number" min="0" defaultValue="0" />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creating..." : "Create Coupon"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {viewMode === 'list' ? (
      <Card className="border-none shadow-sm">
        <CardContent className="p-0">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="w-[50px] px-6 py-4">
                    <Checkbox 
                        checked={selectedIds.length === initialData.length && initialData.length > 0}
                        onCheckedChange={() => {
                            if (selectedIds.length === initialData.length) setSelectedIds([]);
                            else setSelectedIds(initialData.map(c => c.id));
                        }}
                    />
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Code</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Discount</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Expiry</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Usage</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {initialData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No coupons found</td>
                </tr>
              ) : (
                initialData.map((coupon) => (
                  <tr key={coupon.id} className={selectedIds.includes(coupon.id) ? "bg-muted/50" : "hover:bg-gray-50/50"}>
                    <td className="px-6 py-4">
                        <Checkbox 
                            checked={selectedIds.includes(coupon.id)}
                            onCheckedChange={() => handleSelect(coupon.id)}
                        />
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{coupon.code}</td>
                    <td className="px-6 py-4 text-gray-600">
                      {coupon.type === 'percentage' ? `${coupon.value}%` : formatCurrency(coupon.value)}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {coupon.endDate ? format(new Date(coupon.endDate), 'dd/MM/yyyy') : 'No expiry'}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {coupon.usedCount || 0} / {coupon.usageLimit === 0 ? '∞' : coupon.usageLimit}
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
                          <DropdownMenuItem asChild>
                            <Link href={`/webapp/marketing/coupons/${coupon.id}/edit`} className="flex items-center cursor-pointer">
                              <Sparkles className="mr-2 h-4 w-4" />
                              Quick Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.open(`/admin/collections/coupons/${coupon.id}`, '_blank')} className="cursor-pointer">
                            <FileText className="mr-2 h-4 w-4" />
                            Full Edit (CMS)
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(coupon.id)} className="text-red-600 cursor-pointer">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {initialData.map(coupon => (
                <Card key={coupon.id} className={selectedIds.includes(coupon.id) ? "ring-2 ring-primary" : ""}>
                    <CardContent className="p-4 relative">
                        <div className="absolute top-4 left-4 z-10">
                            <Checkbox 
                                checked={selectedIds.includes(coupon.id)}
                                onCheckedChange={() => handleSelect(coupon.id)}
                            />
                        </div>
                        <div className="pl-8 pt-1">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-lg">{coupon.code}</h3>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem asChild>
                                            <Link href={`/webapp/marketing/coupons/${coupon.id}/edit`}>Edit</Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleDelete(coupon.id)} className="text-red-600">Delete</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                            <p className="text-2xl font-bold text-primary mb-1">
                                {coupon.type === 'percentage' ? `${coupon.value}%` : formatCurrency(coupon.value)} OFF
                            </p>
                            <div className="text-sm text-muted-foreground space-y-1">
                                <p>Expires: {coupon.endDate ? format(new Date(coupon.endDate), 'dd/MM/yyyy') : 'Never'}</p>
                                <p>Used: {coupon.usedCount || 0} / {coupon.usageLimit === 0 ? '∞' : coupon.usageLimit}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
      )}
    </div>
  )
}
