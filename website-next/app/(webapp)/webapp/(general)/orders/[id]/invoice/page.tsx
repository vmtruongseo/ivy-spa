import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Printer, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const payload = await getPayloadClient();
  
  const order = await payload.findByID({
    collection: 'orders',
    id: resolvedParams.id,
    depth: 2,
  });

  if (!order) {
    notFound();
  }

  const customer = typeof order.customer === 'object' ? order.customer : null;
  const items = order.items || [];
  const subtotal = items.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0);
  const discount = order.discount || 0;
  const total = order.total || (subtotal - discount);

  return (
    <div className="min-h-screen bg-gray-50 p-8 flex flex-col items-center">
      <div className="w-full max-w-3xl mb-6 flex justify-between items-center print:hidden">
        <Button variant="outline" asChild>
          <Link href="/webapp/orders">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Orders
          </Link>
        </Button>
        <Button onClick={() => window.print()} className="bg-ivy-primary text-white">
          <Printer className="mr-2 h-4 w-4" /> Print Invoice
        </Button>
      </div>

      <div className="bg-white w-full max-w-3xl p-12 shadow-lg rounded-lg print:shadow-none print:p-0 print:w-full">
        {/* Header */}
        <div className="flex justify-between items-start mb-12 border-b pb-8">
          <div>
            <h1 className="text-4xl font-playfair font-bold text-gray-900 mb-2">INVOICE</h1>
            <p className="text-gray-500">#{order.id.substring(0, 8).toUpperCase()}</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold text-ivy-primary mb-1">IVY BEAUTY & SPA</h2>
            <p className="text-sm text-gray-500">123 Luxury Avenue, District 1</p>
            <p className="text-sm text-gray-500">Ho Chi Minh City, Vietnam</p>
            <p className="text-sm text-gray-500">contact@ivyspa.com | +84 90 123 4567</p>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-12 mb-12">
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Bill To</h3>
            {customer ? (
              <div className="space-y-1">
                <p className="font-bold text-gray-900 text-lg">{customer.fullName}</p>
                <p className="text-gray-600">{customer.phone}</p>
                <p className="text-gray-600">{customer.email}</p>
                <p className="text-gray-600">{customer.address}</p>
              </div>
            ) : (
              <p className="text-gray-500 italic">Walk-in Customer</p>
            )}
          </div>
          <div className="text-right">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">Invoice Date:</span>
                <span className="font-medium">{format(new Date(order.createdAt), 'MMM dd, yyyy')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Due Date:</span>
                <span className="font-medium">{format(new Date(order.createdAt), 'MMM dd, yyyy')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status:</span>
                <span className="font-medium capitalize">{order.status}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full mb-12">
          <thead>
            <tr className="border-b-2 border-gray-100">
              <th className="text-left py-4 font-bold text-gray-600">Item Description</th>
              <th className="text-center py-4 font-bold text-gray-600">Qty</th>
              <th className="text-right py-4 font-bold text-gray-600">Price</th>
              <th className="text-right py-4 font-bold text-gray-600">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {items.map((item: any, index: number) => (
              <tr key={index}>
                <td className="py-4">
                  <p className="font-medium text-gray-900">{item.productName || item.serviceName || 'Item'}</p>
                  {item.staff && (
                    <p className="text-xs text-gray-400">Staff: {(item.staff as any)?.name || 'Unknown'}</p>
                  )}
                </td>
                <td className="text-center py-4 text-gray-600">{item.quantity}</td>
                <td className="text-right py-4 text-gray-600">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                </td>
                <td className="text-right py-4 font-medium text-gray-900">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end mb-12">
          <div className="w-64 space-y-3">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-xl font-bold text-gray-900 pt-4 border-t border-gray-200">
              <span>Total</span>
              <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(total)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-gray-400 text-sm pt-8 border-t border-gray-100">
          <p className="mb-2">Thank you for choosing IVY Beauty & Spa!</p>
          <p>For any inquiries, please contact us within 24 hours.</p>
        </div>
      </div>
    </div>
  );
}
