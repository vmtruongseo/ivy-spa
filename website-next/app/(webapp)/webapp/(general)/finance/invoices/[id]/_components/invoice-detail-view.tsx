'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Invoice } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Printer, Download, CreditCard } from 'lucide-react';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface InvoiceDetailViewProps {
  invoice: Invoice;
  currency?: string;
}

export default function InvoiceDetailView({ invoice, currency = 'CAD' }: InvoiceDetailViewProps) {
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
            <h1 className="text-2xl font-bold tracking-tight">Invoice #{invoice.invoiceNumber}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <span>Created: {format(new Date(invoice.createdAt), 'PPP')}</span>
              <Badge variant={invoice.status === 'paid' ? 'default' : 'destructive'} className="capitalize">
                {invoice.status}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Items Table */}
          <Card>
            <CardHeader>
              <CardTitle>Invoice Items</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoice.items?.map((item: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell>{item.description}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(item.amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mt-6 flex flex-col items-end space-y-2">
                <div className="flex justify-between w-full max-w-xs text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span>{formatCurrency(invoice.subtotal)}</span>
                </div>
                {/* Add Tax/Discount here if available in schema */}
                <div className="flex justify-between w-full max-w-xs text-lg font-bold border-t pt-2">
                  <span>Total:</span>
                  <span>{formatCurrency(invoice.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle>Bill To</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="font-medium">
                {typeof invoice.customer === 'object' ? (invoice.customer as any)?.fullName || (invoice.customer as any)?.email : 'Unknown Customer'}
              </p>
              {typeof invoice.customer === 'object' && (invoice.customer as any).phone && (
                <p className="text-sm text-muted-foreground">{(invoice.customer as any).phone}</p>
              )}
              {typeof invoice.customer === 'object' && (invoice.customer as any).email && (
                <p className="text-sm text-muted-foreground">{(invoice.customer as any).email}</p>
              )}
            </CardContent>
          </Card>

          {/* Payment Info */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-sm font-medium text-muted-foreground">Due Date</span>
                <p>{invoice.dueDate ? format(new Date(invoice.dueDate), 'PPP') : 'N/A'}</p>
              </div>
              {/* If there are related payments, list them here */}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
