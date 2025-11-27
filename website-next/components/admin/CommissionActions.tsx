"use client"

import { Button } from "@/components/ui/button"
import { Download, Printer } from "lucide-react"

interface CommissionActionsProps {
  data: any[]
  startDate: string
  endDate: string
}

export default function CommissionActions({ data, startDate, endDate }: CommissionActionsProps) {
  
  const handleExport = () => {
    // Define CSV headers
    const headers = [
      "Staff Name",
      "Services Count",
      "Total Sales",
      "Base Salary",
      "Commission",
      "Tips",
      "Total Earnings"
    ];

    // Format data rows
    const rows = data.map(staff => [
      staff.name,
      staff.servicesCount,
      staff.totalSales,
      staff.baseSalary || 0,
      staff.commission,
      staff.tips,
      (staff.baseSalary || 0) + staff.commission + staff.tips
    ]);

    // Combine headers and rows
    const csvContent = [
      "\uFEFF" + headers.join(","), // Add BOM for Unicode support
      ...rows.map(row => row.join(","))
    ].join("\n");

    // Create blob and download link
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `commission_report_${startDate}_${endDate}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={handleExport} className="gap-2">
        <Download className="h-4 w-4" />
        Export CSV
      </Button>
      <Button variant="outline" size="sm" onClick={handlePrint} className="gap-2">
        <Printer className="h-4 w-4" />
        Print
      </Button>
    </div>
  )
}
