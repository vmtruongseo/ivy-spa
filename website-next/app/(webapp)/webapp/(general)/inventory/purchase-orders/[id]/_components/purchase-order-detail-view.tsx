'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { PurchaseOrder } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Truck, Calendar, Package } from 'lucide-react';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PurchaseOrderDetailViewProps {
  po: PurchaseOrder;
  currency?: string;
}

export default function PurchaseOrderDetailView({ po, currency = 'CAD' }: PurchaseOrderDetailViewProps) {
  const router = useRouter();

  const formatCurrency = (amount: number) => {
    const currencyConfig: Record<string, { locale: string; currency: string }> = {
      'VND': { locale: 'vi-VN', currency: 'VND' },
      'CAD': { locale: 'en-CA', currency: 'CAD' },
      'USD': { locale: 'en-US', currency: 'USD' },
    };
    const config = currencyConfig[currency] || currencyConfig['CAD'];
    return new Intl.NumberFormat(config.locale, { style: 'currency', currency: config.currency }).format(amount);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Purchase Order #{po.poNumber}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Badge variant={po.status === 'received' ? 'default' : 'outline'} className="capitalize">
                {po.status}
              </Badge>
              {po.expectedDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Expected: {format(new Date(po.expectedDate), 'PPP')}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {po.status === 'ordered' && (
            <Button>Receive Stock</Button>
          )}
          <Button variant="outline">Edit Order</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Items Table */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Unit Cost</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {po.items?.map((item: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell>
                        {typeof item.item === 'object' ? item.item.name : 'Unknown Product'}
                      </TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.unitCost)}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(item.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mt-6 flex justify-end">
                <div className="flex justify-between w-full max-w-xs text-lg font-bold border-t pt-2">
                  <span>Total Amount:</span>
                  <span>{formatCurrency(po.totalAmount || 0)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {po.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm">{po.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Supplier Info */}
          <Card>
            <CardHeader>
              <CardTitle>Supplier</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {typeof po.supplier === 'object' ? (po.supplier as any).name : 'Unknown Supplier'}
                </span>
              </div>
              {/* Add more supplier details if available */}
            </CardContent>
          </Card>

          {/* Status Info */}
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-sm font-medium text-muted-foreground">Created</span>
                <p>{format(new Date(po.createdAt), 'PPP')}</p>
              </div>
              {po.receivedDate && (
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Received</span>
                  <p>{format(new Date(po.receivedDate), 'PPP')}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
