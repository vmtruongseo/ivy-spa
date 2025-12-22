'use client'

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { Payment, Invoice } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { CreditCard, DollarSign, Calendar, CheckCircle, XCircle, Clock, LayoutGrid, List, MoreHorizontal, Eye, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import SearchInput from '@/components/admin/SearchInput';

interface PaymentListProps {
  data: Payment[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function PaymentList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 10,
}: PaymentListProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
        <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900">No payments found</h3>
        <p className="text-gray-500">Record a payment when you receive money.</p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 hover:bg-green-100';
      case 'pending': return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100';
      case 'failed': return 'bg-red-100 text-red-800 hover:bg-red-100';
      case 'refunded': return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
      default: return 'bg-gray-100 text-gray-600 hover:bg-gray-100';
    }
  };

  const getMethodLabel = (method: string) => {
    switch (method) {
      case 'cash': return 'Cash';
      case 'card': return 'Credit Card';
      case 'transfer': return 'Bank Transfer';
      case 'ewallet': return 'E-Wallet';
      default: return method;
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="w-full sm:w-72">
          <SearchInput placeholder="Search payments..." />
        </div>
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewMode('grid')}
            className={cn("h-8 px-2", viewMode === 'grid' && "bg-white shadow-sm")}
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewMode('list')}
            className={cn("h-8 px-2", viewMode === 'list' && "bg-white shadow-sm")}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {!data || data.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No payments found</h3>
          <p className="text-gray-500">Record a payment when you receive money.</p>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.map((payment) => {
                const invoice = payment.invoice as Invoice;

                return (
                  <Card key={payment.id} className="hover:shadow-md transition-shadow group relative">
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 bg-white/80 backdrop-blur-sm">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link href={`/webapp/finance/payments/${payment.id}`}>
                              <Eye className="mr-2 h-4 w-4" /> View Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-ivy-primary" />
                          <span className="font-medium text-gray-900">{getMethodLabel(payment.method)}</span>
                        </div>
                        <Badge className={getStatusColor(payment.status || 'completed')}>
                          {payment.status || 'completed'}
                        </Badge>
                      </div>

                      <div className="space-y-3 text-sm text-gray-600">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Amount:</span>
                          <span className="font-bold text-green-600">+{payment.amount.toLocaleString()} ₫</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Date:</span>
                          <span>{new Date(payment.date).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Invoice:</span>
                          <span className="font-mono">
                            {invoice ? invoice.invoiceNumber : '-'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Transaction ID:</span>
                          <span className="font-mono text-xs">{payment.transactionId || '-'}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="rounded-md border bg-white">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((payment) => {
                    const invoice = payment.invoice as Invoice;

                    return (
                      <TableRow key={payment.id}>
                        <TableCell>
                          {new Date(payment.date).toLocaleString()}
                        </TableCell>
                        <TableCell className="font-mono">
                          {invoice ? (
                            <Link href={`/webapp/finance/invoices/${invoice.id}`} className="hover:underline text-blue-600">
                              {invoice.invoiceNumber}
                            </Link>
                          ) : '-'}
                        </TableCell>
                        <TableCell className="capitalize">
                          {getMethodLabel(payment.method)}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-gray-500">
                          {payment.transactionId || '-'}
                        </TableCell>
                        <TableCell className="font-bold text-green-600">
                          +{payment.amount.toLocaleString()} ₫
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(payment.status || 'completed')}>
                            {payment.status || 'completed'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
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
                                <Link href={`/webapp/finance/payments/${payment.id}`}>
                                  <Eye className="mr-2 h-4 w-4" /> View Details
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}

      {totalPages > 1 && (
        <ListPagination
          totalPages={totalPages}
          currentPage={currentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          showingCount={data.length}
        />
      )}
    </div>
  );
}
