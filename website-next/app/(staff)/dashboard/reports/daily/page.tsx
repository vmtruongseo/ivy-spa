import React from 'react';
import DailyReportView from '@/modules/sales/components/Reports/DailyReportView';

export const metadata = {
  title: 'Daily Operations Report | IVY Spa',
};

export default function DailyReportPage() {
  return (
    <div className="h-full p-6 flex flex-col overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Daily Operations Report</h1>
        <p className="text-gray-500">Overview of daily revenue, orders, and staff performance.</p>
      </div>
      <DailyReportView />
    </div>
  );
}
