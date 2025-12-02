'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { format } from 'date-fns';
import { 
  DollarSign, 
  Download, 
  RefreshCw, 
  CheckCircle, 
  Lock 
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from 'sonner';
import Pagination from "@/components/admin/Pagination";

interface Payroll {
  id: string;
  staff: any;
  period: string;
  baseSalary: number;
  commissionAmount: number;
  tipsAmount: number;
  bonus: number;
  deductions: any[];
  totalSalary: number;
  totalHours: number;
  status: 'draft' | 'approved' | 'paid';
}

interface PayrollManagerProps {
  data: Payroll[];
  totalPages: number;
  currentPage: number;
}

const STATUS_COLORS = {
  draft: 'bg-gray-100 text-gray-800',
  approved: 'bg-blue-100 text-blue-800',
  paid: 'bg-green-100 text-green-800',
};

import { PayslipView } from './PayslipView';
import { PayrollAnalytics } from './PayrollAnalytics';

export default function PayrollManager({ data, totalPages, currentPage }: PayrollManagerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isGenerating, setIsGenerating] = useState(false);
  const currentPeriod = searchParams.get('period') || format(new Date(), 'yyyy-MM');

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/payroll/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ period: currentPeriod }),
      });

      const result = await res.json();
      
      if (!res.ok) {
        throw new Error(result.message || 'Failed to generate payroll');
      }

      toast.success(`Generated payroll for ${result.count} staff members`);
      router.refresh();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to generate payroll');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePeriodChange = (period: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('period', period);
    params.set('page', '1');
    router.push(`?${params.toString()}`);
  };

  const handleExport = async () => {
    try {
      const res = await fetch('/api/payroll/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ period: currentPeriod }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to export');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payroll-export-${currentPeriod}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('Exported successfully');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to export');
    }
  };

  const formatCurrency = (amount: number) => {
    // Use global settings if available, otherwise fallback to safe default
    // TODO: Fetch from FinanceSettings global
    return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(amount);
  };

  // Helper to safely get staff name from localized field
  const getStaffName = (staff: any) => {
      if (!staff) return 'Unknown';
      // If staff is just an ID string (not populated)
      if (typeof staff === 'string') return 'Unknown'; 
      
      const name = staff.name;
      // Handle localized object { en: "Name", vi: "Tên" }
      if (typeof name === 'object' && name !== null) {
          return name.en || name.vi || 'Unknown';
      }
      // Handle string
      return name || 'Unknown';
  };

  // Helper to safely get staff role
  const getStaffRole = (staff: any) => {
      if (!staff || !staff.roles || !Array.isArray(staff.roles) || staff.roles.length === 0) return 'Staff';
      const role = staff.roles[0];
      if (typeof role === 'string') return role; // ID or string
      return role.name || 'Staff';
  };

  return (
    <div className="space-y-6">
      {/* Analytics Section */}
      {data.length > 0 && <PayrollAnalytics data={data} />}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold">Payroll Management</h2>
          <Select value={currentPeriod} onValueChange={handlePeriodChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select Period" />
            </SelectTrigger>
            <SelectContent>
              {/* Generate last 12 months */}
              {Array.from({ length: 12 }).map((_, i) => {
                const d = new Date();
                d.setDate(1); // Avoid end-of-month rollover issues
                d.setMonth(d.getMonth() - i);
                const val = format(d, 'yyyy-MM');
                return <SelectItem key={val} value={val}>{val}</SelectItem>;
              })}
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleGenerate} disabled={isGenerating}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
            {isGenerating ? 'Generating...' : 'Recalculate Payroll'}
          </Button>
          <Button variant="default" className="bg-ivy-primary text-white" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export Bank File
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff</TableHead>
                <TableHead className="text-right">Hours</TableHead>
                <TableHead className="text-right">Base Salary</TableHead>
                <TableHead className="text-right">Commission</TableHead>
                <TableHead className="text-right">Tips</TableHead>
                <TableHead className="text-right">Bonus/Deduct</TableHead>
                <TableHead className="text-right font-bold">Net Salary</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                    No payroll records found for this period. Click "Recalculate" to generate.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((payroll) => {
                  const bonus = payroll.bonus || 0;
                  const deductions = payroll.deductions?.reduce((acc: number, curr: any) => acc + (curr.amount || 0), 0) || 0;
                  
                  return (
                    <TableRow key={payroll.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                            <span className="text-xs font-bold">
                              {getStaffName(payroll.staff).charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium">
                              {getStaffName(payroll.staff)}
                            </p>
                            <p className="text-xs text-gray-500">
                              {typeof payroll.staff === 'object' ? payroll.staff.email : ''}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{payroll.totalHours?.toFixed(1) || 0}h</TableCell>
                      <TableCell className="text-right">{formatCurrency(payroll.baseSalary)}</TableCell>
                      <TableCell className="text-right text-green-600">+{formatCurrency(payroll.commissionAmount)}</TableCell>
                      <TableCell className="text-right text-blue-600">+{formatCurrency(payroll.tipsAmount)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-col text-xs">
                          {bonus > 0 && <span className="text-green-600">+{formatCurrency(bonus)}</span>}
                          {deductions > 0 && <span className="text-red-600">-{formatCurrency(deductions)}</span>}
                          {bonus === 0 && deductions === 0 && <span className="text-gray-400">-</span>}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-bold text-ivy-primary">
                        {formatCurrency(payroll.totalSalary)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={STATUS_COLORS[payroll.status]}>
                          {payroll.status.charAt(0).toUpperCase() + payroll.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <PayslipView 
                            payroll={payroll} 
                            staffName={getStaffName(payroll.staff)}
                            staffRole={getStaffRole(payroll.staff)}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Pagination totalPages={totalPages} currentPage={currentPage} />
    </div>
  );
}
