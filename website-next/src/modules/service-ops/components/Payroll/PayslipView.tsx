'use client';

import React, { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Button } from "@/components/ui/button";
import { Printer, Eye, X } from 'lucide-react';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";

interface PayslipProps {
  payroll: any; // Replace with proper type
  staffName: string;
  staffRole: string;
}

export const PayslipView = ({ payroll, staffName, staffRole }: PayslipProps) => {
  const componentRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Payslip-${payroll.period}-${staffName}`,
  });

  const formatCurrency = (amount: number) => {
    // Use global settings if available, otherwise fallback to safe default
    return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(amount || 0);
  };

  const PayslipContent = () => (
    <div ref={componentRef} className="p-12 bg-white text-black font-sans h-full max-w-[800px] mx-auto">
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-gray-800 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-playfair font-bold text-ivy-primary mb-2">IVY Beauty & Spa</h1>
          <p className="text-sm text-gray-600">123 Luxury Avenue, District 1</p>
          <p className="text-sm text-gray-600">Ho Chi Minh City, Vietnam</p>
          <p className="text-sm text-gray-600">contact@ivyspa.com | +84 123 456 789</p>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-bold uppercase tracking-widest text-gray-400">Payslip</h2>
          <p className="text-lg font-semibold mt-2">{payroll.period}</p>
        </div>
      </div>

      {/* Staff Info */}
      <div className="bg-gray-50 p-6 rounded-lg mb-8 grid grid-cols-2 gap-y-4 gap-x-8">
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Employee Name</p>
          <p className="font-bold text-lg text-gray-900">{staffName}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Role / Position</p>
          <p className="font-medium text-gray-900">{staffRole}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Employee ID</p>
          <p className="font-medium text-gray-900">{typeof payroll.staff === 'string' ? payroll.staff : payroll.staff.id}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Pay Date</p>
          <p className="font-medium text-gray-900">{format(new Date(), 'MMMM dd, yyyy')}</p>
        </div>
      </div>

      {/* Earnings Table */}
      <div className="mb-8">
        <h3 className="text-sm font-bold uppercase tracking-wider border-b border-gray-300 pb-2 mb-4 text-gray-700">Earnings</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500">
              <th className="pb-2 font-medium">Description</th>
              <th className="pb-2 font-medium text-right">Hours / Rate</th>
              <th className="pb-2 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            <tr>
              <td className="py-3">Base Salary</td>
              <td className="py-3 text-right">{payroll.totalHours ? `${payroll.totalHours.toFixed(1)} hrs` : '-'}</td>
              <td className="py-3 text-right font-medium">{formatCurrency(payroll.baseSalary)}</td>
            </tr>
            <tr>
              <td className="py-3">Commissions</td>
              <td className="py-3 text-right">-</td>
              <td className="py-3 text-right font-medium">{formatCurrency(payroll.commissionAmount)}</td>
            </tr>
            <tr>
              <td className="py-3">Tips</td>
              <td className="py-3 text-right">-</td>
              <td className="py-3 text-right font-medium">{formatCurrency(payroll.tipsAmount)}</td>
            </tr>
            {payroll.bonus > 0 && (
              <tr>
                <td className="py-3 text-green-600">Bonus</td>
                <td className="py-3 text-right">-</td>
                <td className="py-3 text-right font-medium text-green-600">{formatCurrency(payroll.bonus)}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Deductions Table */}
      <div className="mb-8">
        <h3 className="text-sm font-bold uppercase tracking-wider border-b border-gray-300 pb-2 mb-4 text-gray-700">Deductions</h3>
        <table className="w-full text-sm">
          <tbody className="divide-y divide-gray-100">
            {payroll.deductions && payroll.deductions.length > 0 ? (
              payroll.deductions.map((deduction: any, index: number) => (
                <tr key={index}>
                  <td className="py-3 text-red-600">{deduction.reason || 'Miscellaneous Deduction'}</td>
                  <td className="py-3 text-right font-medium text-red-600">-{formatCurrency(deduction.amount)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="py-3 text-gray-400 italic">No deductions</td>
                <td className="py-3 text-right text-gray-400">-</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Net Pay */}
      <div className="bg-gray-900 text-white p-6 rounded-lg flex justify-between items-center mb-12">
        <div>
          <p className="text-sm opacity-80 uppercase tracking-wider">Total Net Pay</p>
          <p className="text-xs opacity-60 mt-1">Transfer to: {payroll.staff?.bankInfo?.bankName || 'Bank Account'}</p>
        </div>
        <div className="text-3xl font-bold font-montserrat">
          {formatCurrency(payroll.totalSalary)}
        </div>
      </div>

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-16 mt-auto pt-12">
        <div className="text-center">
          <div className="border-b border-gray-300 mb-4 h-16"></div>
          <p className="font-bold text-sm uppercase">Employer Signature</p>
          <p className="text-xs text-gray-500 mt-1">IVY Beauty & Spa</p>
        </div>
        <div className="text-center">
          <div className="border-b border-gray-300 mb-4 h-16"></div>
          <p className="font-bold text-sm uppercase">Employee Signature</p>
          <p className="text-xs text-gray-500 mt-1">{staffName}</p>
        </div>
      </div>
      
      <div className="mt-12 text-center text-xs text-gray-400">
        <p>This is a computer-generated document. No signature is required.</p>
      </div>
    </div>
  );


  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Eye className="w-4 h-4 mr-2" />
          View Details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Payslip Details</DialogTitle>
        </DialogHeader>
        
        <div className="border rounded-md shadow-sm">
          <PayslipContent />
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
          <Button onClick={() => handlePrint && handlePrint()}>
            <Printer className="w-4 h-4 mr-2" />
            Print Payslip
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
