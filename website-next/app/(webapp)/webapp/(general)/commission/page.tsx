import React from 'react';
import CommissionList from '@/modules/service-ops/components/CommissionList';

export const metadata = {
  title: 'Commission Management | IVY Admin',
};

export default function CommissionPage() {
  return (
    <div className="h-full p-6 flex flex-col overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Commission Management</h1>
        <p className="text-gray-500">Track and approve staff commissions.</p>
      </div>
      <CommissionList />
    </div>
  );
}
