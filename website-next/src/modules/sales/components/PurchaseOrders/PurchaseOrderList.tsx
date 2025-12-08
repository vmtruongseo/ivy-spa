"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, FileText, Calendar, MoreHorizontal, Eye } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { format } from "date-fns"
import Link from "next/link"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function PurchaseOrderList({ initialData }: { initialData: any[] }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2">
          <Plus size={18} />
          Create Purchase Order
        </Button>
      </div>

      <Card className="border-none shadow-sm">
        <CardContent className="p-0">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">PO Number</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Supplier</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Total Amount</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider pl-8">Expected Date</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {initialData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No purchase orders found</td>
                </tr>
              ) : (
                initialData.map((po) => (
                  <tr key={po.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">{po.poNumber}</td>
                    <td className="px-6 py-4 text-gray-600">{po.supplier?.name || 'Unknown'}</td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className={
                          po.status === 'received' ? 'bg-green-50 text-green-700 border-green-200' :
                          po.status === 'ordered' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          po.status === 'cancelled' ? 'bg-red-50 text-red-700 border-red-200' :
                          'bg-gray-100 text-gray-600 border-gray-200'
                      }>
                          {po.status?.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">{formatCurrency(po.totalAmount)}</td>
                    <td className="px-6 py-4 text-gray-600 pl-8">
                      {po.expectedDate ? format(new Date(po.expectedDate), 'dd/MM/yyyy') : '-'}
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
                            <Link href={`/webapp/inventory/purchase-orders/${po.id}`} className="flex items-center cursor-pointer">
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.open(`/admin/collections/purchase-orders/${po.id}`, '_blank')} className="cursor-pointer">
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
