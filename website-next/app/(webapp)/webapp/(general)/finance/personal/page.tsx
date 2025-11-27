import React from 'react';
import RevenueChart from '@/modules/sales/components/Dashboard/RevenueChart';

export const metadata = {
  title: 'Revenue Report | IVY Spa',
};

export default function RevenuePage() {
  return (
    <div className="h-full p-6 flex flex-col overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Revenue Report</h1>
        <p className="text-gray-500">Financial performance overview</p>
      </div>
      <RevenueChart />
    </div>
  );
}
