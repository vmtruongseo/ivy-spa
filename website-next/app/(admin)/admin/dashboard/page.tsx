import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { startOfDay, endOfDay } from "date-fns";
import { formatCurrency } from "@/lib/utils";
import { DollarSign, ShoppingBag, AlertTriangle, FileText, MapPin } from "lucide-react";
import Link from "next/link";
import { auth } from "@/auth";

export const metadata = {
  title: 'Super Manager Dashboard | IVY Spa',
};

export default async function AdminDashboard() {
  const payload = await getPayloadClient();
  const session = await auth();
  const user = session?.user;
  const today = new Date();

  const roles = (user?.roles as string[]) || [];
  const isSuperAdmin = roles.includes('super-admin') || roles.includes('admin');
  const isBranchManager = roles.includes('branch-manager');
  const userLocation = user?.location;

  let locationFilter: any = {};
  if (!isSuperAdmin && isBranchManager && userLocation) {
    locationFilter = {
      location: { equals: userLocation }
    };
  }

  // 1. Fetch Orders Today (Completed)
  const { docs: orders } = await payload.find({
    collection: 'orders',
    where: {
      and: [
        {
          createdAt: {
            greater_than_equal: startOfDay(today).toISOString(),
            less_than_equal: endOfDay(today).toISOString(),
          },
        },
        { status: { equals: 'completed' } },
        ...(Object.keys(locationFilter).length > 0 ? [locationFilter] : [])
      ]
    },
    depth: 0,
    limit: 1000,
  });

  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
  const totalOrders = orders.length;

  // 2. Fetch Locations
  const { docs: locations } = await payload.find({
    collection: 'locations',
    where: Object.keys(locationFilter).length > 0 ? { id: { equals: userLocation } } : {},
    pagination: false,
  });

  // 3. Calculate Revenue per Location
  const locationStats = locations.map(loc => {
    const locOrders = orders.filter(o => o.location === loc.id);
    return {
      id: loc.id,
      name: loc.name,
      revenue: locOrders.reduce((sum, o) => sum + (o.total || 0), 0),
      orderCount: locOrders.length
    };
  });

  // 4. Fetch Pending Expenses
  const { totalDocs: pendingExpensesCount } = await payload.find({
    collection: 'expenses',
    where: { 
      and: [
        { status: { equals: 'pending' } },
        ...(Object.keys(locationFilter).length > 0 ? [locationFilter] : [])
      ]
    },
    limit: 0,
  });

  // 5. Fetch Low Stock Items
  const { docs: stockLevels } = await payload.find({
    collection: 'stock-levels',
    where: Object.keys(locationFilter).length > 0 ? locationFilter : {},
    limit: 1000,
    depth: 1,
  });

  const lowStockCount = stockLevels.filter(sl => {
    const qty = sl.quantity || 0;
    const min = sl.minThreshold || 0;
    return qty < min;
  }).length;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-playfair font-bold text-gray-800">
          {isSuperAdmin ? 'Global Overview' : 'Branch Overview'}
        </h2>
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
          <h3 className="text-gray-500 text-sm font-medium">Total Revenue</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(totalRevenue)}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <ShoppingBag size={24} />
            </div>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">Today</span>
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Total Orders</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalOrders}</p>
        </div>

        <Link href="/admin/inventory" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-100 text-red-600 rounded-lg">
              <AlertTriangle size={24} />
            </div>
            {lowStockCount > 0 && (
              <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">Action Needed</span>
            )}
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Low Stock Items</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">{lowStockCount}</p>
        </Link>

        <Link href="/admin/finance" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-lg">
              <FileText size={24} />
            </div>
            {pendingExpensesCount > 0 && (
              <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-full">Pending</span>
            )}
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Expense Requests</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">{pendingExpensesCount}</p>
        </Link>
      </div>

      {/* Branch Performance */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800">Branch Performance (Today)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Branch</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Orders</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Contribution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {locationStats.map((loc) => {
                const contribution = totalRevenue > 0 ? (loc.revenue / totalRevenue) * 100 : 0;
                return (
                  <tr key={loc.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <MapPin size={16} className="text-gray-400 mr-2" />
                        <span className="text-sm font-medium text-gray-900">
                            {typeof loc.name === 'string' ? loc.name : (loc.name as any)?.en || 'Unknown'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">
                      {loc.orderCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-gray-900">
                      {formatCurrency(loc.revenue)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-xs">{contribution.toFixed(1)}%</span>
                        <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-ivy-primary rounded-full" 
                            style={{ width: `${contribution}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
