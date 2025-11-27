import React from 'react';
import StaffTipsList from '@/modules/sales/components/Dashboard/StaffTipsList';

export const metadata = {
  title: 'Tips Report | IVY Spa',
};

export default function TipsPage() {
  return (
    <div className="h-full p-6 flex flex-col overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Tips & Commission</h1>
        <p className="text-gray-500">Track your earnings from tips</p>
      </div>
      <StaffTipsList />
    </div>
  );
}
