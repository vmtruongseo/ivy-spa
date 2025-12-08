import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { auth } from "@/auth";
import { startOfDay, endOfDay } from "date-fns";
import { formatCurrency } from "@/lib/utils";
import { DollarSign, Users, AlertTriangle, FileText, Clock } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: 'Branch Manager Dashboard | IVY Spa',
};

export default async function ManagerDashboard() {
  const session = await auth();
  const payload = await getPayloadClient();
  const today = new Date();
  
  // Handle location ID which might be an object or string depending on population
  const locationData = session?.user?.location;
  const locationId = typeof locationData === 'object' ? locationData?.id : locationData;

  if (!locationId) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold text-red-600">No Location Assigned</h2>
        <p className="text-gray-600 mt-2">Please contact a Super Admin to assign a branch to your account.</p>
      </div>
    );
  }

  // 1. Fetch My Orders (Today)
  const { docs: orders } = await payload.find({
    collection: 'orders',
    where: {
      location: { equals: locationId },
      createdAt: {
        greater_than_equal: startOfDay(today).toISOString(),
        less_than_equal: endOfDay(today).toISOString(),
      },
      status: { equals: 'completed' }
    },
    depth: 0,
    limit: 1000,
  });

  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
  const totalOrders = orders.length;

  // 2. Fetch Staff on Duty (Rosters)
  const { docs: rosters } = await payload.find({
    collection: 'rosters',
    where: {
      location: { equals: locationId },
      date: {
        greater_than_equal: startOfDay(today).toISOString(),
        less_than_equal: endOfDay(today).toISOString(),
      },
    },
    depth: 1,
  });

  // 3. Fetch Low Stock
  const { docs: stockLevels } = await payload.find({
    collection: 'stock-levels',
    where: {
      location: { equals: locationId },
    },
    limit: 1000,
    depth: 1,
  });
  
  const lowStockCount = stockLevels.filter(sl => {
    const qty = sl.quantity || 0;
    // @ts-ignore
    const min = (typeof sl.item === 'object' && sl.item?.lowStockThreshold) ? sl.item.lowStockThreshold : 0;
    return qty < min;
  }).length;

  // 4. Fetch Pending Expenses
  const { totalDocs: pendingExpensesCount } = await payload.find({
    collection: 'expenses',
    where: { 
        location: { equals: locationId },
        status: { equals: 'pending' } 
    },
  });

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-playfair font-bold text-gray-800">Branch Overview</h2>
          <p className="text-sm text-gray-500 mt-1">Managing: {typeof locationData === 'object' ? (locationData as any).name : 'My Branch'}</p>
        </div>
        <div className="text-sm text-gray-500">
          {today.toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
              <DollarSign size={24} />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">Today</span>
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Daily Revenue</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(totalRevenue)}</p>
          <p className="text-xs text-gray-400 mt-1">{totalOrders} orders processed</p>
        </div>

        <Link href="/manager/staff" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <Users size={24} />
            </div>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">On Duty</span>
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Staff Present</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">{rosters.length}</p>
        </Link>

        <Link href="/manager/inventory" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-100 text-red-600 rounded-lg">
              <AlertTriangle size={24} />
            </div>
            {lowStockCount > 0 && (
              <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">Restock</span>
            )}
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Low Stock Items</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">{lowStockCount}</p>
        </Link>

        <Link href="/manager/expenses" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-lg">
              <FileText size={24} />
            </div>
            {pendingExpensesCount > 0 && (
              <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-full">Action</span>
            )}
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Pending Expenses</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">{pendingExpensesCount}</p>
        </Link>
      </div>

      {/* Staff Roster Preview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-800">Staff on Duty Today</h3>
          <Link href="/manager/staff" className="text-sm text-ivy-primary hover:underline">View Full Roster</Link>
        </div>
        <div className="p-6">
          {rosters.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No staff scheduled for today.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rosters.map((roster: any) => (
                <div key={roster.id} className="flex items-center p-3 border rounded-lg">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-bold mr-3">
                    {roster.staff?.name?.charAt(0) || 'S'}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{roster.staff?.name}</p>
                    <div className="flex items-center text-xs text-gray-500 mt-1">
                      <Clock size={12} className="mr-1" />
                      <span className="capitalize">{roster.shift?.replace('_', ' ')}</span>
                    </div>
                  </div>
                  <div className="ml-auto">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      roster.status === 'present' ? 'bg-green-100 text-green-700' :
                      roster.status === 'absent' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {roster.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
