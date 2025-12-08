'use client'

import React from 'react';
import { useRouter } from 'next/navigation';
import { Order, Customer, Service, Product } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, CreditCard, User, ShoppingBag } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface OrderDetailViewProps {
  order: Order;
}

export default function OrderDetailView({ order }: OrderDetailViewProps) {
  const router = useRouter();
  const customer = order.customer as Customer;
  const customerName = customer?.fullName || order.customerInfo?.fullName || 'Guest';
  const customerPhone = customer?.phone || order.customerInfo?.phone;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Order #{order.id.slice(-6)}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Calendar className="h-3 w-3" /> {format(parseISO(order.createdAt), 'PPP p')}
            </div>
          </div>
        </div>
        <div className="flex gap-2 items-center">
           <Badge variant={order.status === 'completed' ? 'default' : 'secondary'}>
             {order.status.toUpperCase()}
           </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items?.map((item, index) => {
                    const name = item.type === 'service' 
                      ? (item.service as Service)?.name 
                      : (item.product as Product)?.name;
                    
                    return (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{name || 'Unknown Item'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">{item.type}</Badge>
                        </TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">
                          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                        </TableCell>
                        <TableCell className="text-right">
                          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price * item.quantity)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  <TableRow>
                    <TableCell colSpan={4} className="text-right font-bold">Total</TableCell>
                    <TableCell className="text-right font-bold text-lg">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
           {/* Customer Info */}
           <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
               <Avatar className="h-12 w-12">
                  <AvatarImage src={(customer as any)?.avatar?.url} />
                  <AvatarFallback>{customerName.charAt(0)}</AvatarFallback>
               </Avatar>
               <div>
                 <div className="font-medium text-lg">{customerName}</div>
                 <div className="text-muted-foreground">{customerPhone}</div>
               </div>
            </CardContent>
           </Card>

           {/* Payment Info */}
           <Card>
             <CardHeader>
               <CardTitle>Payment</CardTitle>
             </CardHeader>
             <CardContent className="space-y-4">
               <div className="flex justify-between items-center">
                 <span className="text-muted-foreground flex items-center gap-2">
                   <CreditCard className="h-4 w-4" /> Method
                 </span>
                 <span className="capitalize">
                    {typeof order.paymentMethod === 'object' && order.paymentMethod !== null
                      ? (order.paymentMethod as any).name 
                      : order.paymentMethod || 'N/A'}
                 </span>
               </div>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
