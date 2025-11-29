import React from 'react';
import TipPayoutManager from '@/modules/sales/components/Dashboard/TipPayoutManager';

export const metadata = {
  title: 'Tips Management | IVY Admin',
};

export default function TipsPage() {
  return (
    <div className="h-full p-6 flex flex-col overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Tips Management</h1>
        <p className="text-gray-500">Track tips and manage payouts for digital tips.</p>
      </div>
      <TipPayoutManager />
    </div>
  );
}
