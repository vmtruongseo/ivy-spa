"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, MoreHorizontal, CreditCard, Trash2, Edit } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatCurrency } from "@/lib/utils"
import { format } from "date-fns"
import { toast } from "sonner"
import { ControlBar } from "@/components/webapp/ControlBar"
import { Checkbox } from "@/components/ui/checkbox"

export default function GiftCardsList({ initialData = [] }: { initialData?: any[] }) {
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
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setOpen(false)
    toast.success("Gift Card created (Mock)")
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <ControlBar 
            currentView={viewMode}
            onViewChange={setViewMode}
            selectedCount={selectedIds.length}
            onBulkAction={(action) => console.log(action, selectedIds)}
            placeholder="Search gift cards..."
            sortOptions={[
                { label: "Newest", value: "newest" },
                { label: "Balance (High-Low)", value: "balance-desc" },
            ]}
            filterOptions={[
                { label: "Active", value: "active" },
                { label: "Empty", value: "empty" },
            ]}
        />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2 shrink-0">
              <Plus size={18} />
              Issue Gift Card
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Issue New Gift Card</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="code">Card Number / Code</Label>
                <Input id="code" name="code" required placeholder="Auto-generated if empty" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="amount">Initial Balance</Label>
                <Input id="amount" name="amount" type="number" required min="0" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="customer">Customer (Optional)</Label>
                <Input id="customer" name="customer" placeholder="Search customer..." />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="expiryDate">Expiry Date</Label>
                <Input id="expiryDate" name="expiryDate" type="date" />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={loading}>
                  {loading ? "Issuing..." : "Issue Card"}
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
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Card Number</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Balance</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Expiry</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {initialData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No gift cards found</td>
                </tr>
              ) : (
                initialData.map((card) => (
                  <tr key={card.id} className={selectedIds.includes(card.id) ? "bg-muted/50" : "hover:bg-gray-50/50"}>
                    <td className="px-6 py-4">
                        <Checkbox 
                            checked={selectedIds.includes(card.id)}
                            onCheckedChange={() => handleSelect(card.id)}
                        />
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-muted-foreground" />
                        {card.code}
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-bold">
                      {formatCurrency(card.balance)}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {card.customer?.name || 'Anonymous'}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {card.expiryDate ? format(new Date(card.expiryDate), 'dd/MM/yyyy') : 'Never'}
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
                          <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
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
            {initialData.map(card => (
                <Card key={card.id} className={selectedIds.includes(card.id) ? "ring-2 ring-primary" : ""}>
                    <CardContent className="p-4 relative">
                        <div className="absolute top-4 left-4 z-10">
                            <Checkbox 
                                checked={selectedIds.includes(card.id)}
                                onCheckedChange={() => handleSelect(card.id)}
                            />
                        </div>
                        <div className="pl-8 pt-1">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                    <CreditCard className="w-5 h-5 text-primary" />
                                    <h3 className="font-bold text-lg">{card.code}</h3>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem>Edit</DropdownMenuItem>
                                        <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                            <p className="text-2xl font-bold text-primary mb-1">
                                {formatCurrency(card.balance)}
                            </p>
                            <div className="text-sm text-muted-foreground space-y-1">
                                <p>Holder: {card.customer?.name || 'Anonymous'}</p>
                                <p>Expires: {card.expiryDate ? format(new Date(card.expiryDate), 'dd/MM/yyyy') : 'Never'}</p>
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
