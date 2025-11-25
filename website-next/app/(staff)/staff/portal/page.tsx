import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { auth } from "@/auth";
import { formatCurrency } from "@/lib/utils";
import { Calendar, DollarSign, Clock, CheckCircle } from "lucide-react";

export const metadata = {
  title: 'Staff Portal | IVY Spa',
};

export default async function StaffPortal() {
  const session = await auth();
  const payload = await getPayloadClient();
  const userId = session?.user?.id;

  if (!userId) return <div>Please log in.</div>;

  const today = new Date();
  const startOfMonthDate = new Date(today.getFullYear(), today.getMonth(), 1);

  // 1. Fetch My Roster (Next 7 days)
  const { docs: rosters } = await payload.find({
    collection: 'rosters',
    where: {
      staff: { equals: userId },
      date: { greater_than_equal: today.toISOString() }
    },
    sort: 'date',
    limit: 7,
    depth: 1,
  });

  // 2. Fetch My Completed Orders (This Month)
  const { docs: orders } = await payload.find({
    collection: 'orders',
    where: {
      'items.staff': { equals: userId },
      createdAt: { greater_than_equal: startOfMonthDate.toISOString() },
      status: { equals: 'completed' }
    },
    depth: 0, // Performance optimization
  });

  // 3. Fetch User Details for Commission Rate
  const user = await payload.findByID({ collection: 'users', id: userId });
  const commissionRate = user.commissionRate || 0;

  // 4. Calculate Commission
  let totalServiceRevenue = 0;
  let totalTips = 0;

  orders.forEach(order => {
    // Calculate Service Revenue
    if (order.items) {
      order.items.forEach(item => {
        const itemStaffId = typeof item.staff === 'object' ? (item.staff as any)?.id : item.staff;
        if (itemStaffId === userId) {
          totalServiceRevenue += (item.price * item.quantity);
        }
      });
    }

    // Calculate Tips
    if (order.tips) {
      order.tips.forEach(tip => {
        const tipStaffId = typeof tip.staff === 'object' ? (tip.staff as any)?.id : tip.staff;
        if (tipStaffId === userId) {
          totalTips += tip.amount;
        }
      });
    }
  });

  const estimatedCommission = (totalServiceRevenue * (commissionRate / 100));
  const totalEarnings = estimatedCommission + totalTips;

  return (
    <div className="space-y-8 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-playfair font-bold text-gray-800">My Portal</h2>
          <p className="text-sm text-gray-500 mt-1">Welcome back, {user.name}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Commission Rate</p>
          <p className="font-bold text-ivy-primary">{commissionRate}%</p>
        </div>
      </div>

      {/* Earnings Card */}
      <div className="bg-gradient-to-r from-ivy-primary to-teal-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <DollarSign className="text-white/80" size={20} />
          <span className="text-sm font-medium text-white/90">Estimated Earnings (This Month)</span>
        </div>
        <div className="text-3xl font-bold mb-4">{formatCurrency(totalEarnings)}</div>
        <div className="grid grid-cols-2 gap-4 border-t border-white/20 pt-4">
          <div>
            <p className="text-xs text-white/70">Commission</p>
            <p className="font-semibold">{formatCurrency(estimatedCommission)}</p>
          </div>
          <div>
            <p className="text-xs text-white/70">Tips</p>
            <p className="font-semibold">{formatCurrency(totalTips)}</p>
          </div>
        </div>
      </div>

      {/* Upcoming Schedule */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Calendar size={20} />
          Upcoming Shifts
        </h3>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {rosters.length === 0 ? (
            <p className="p-6 text-center text-gray-500">No upcoming shifts scheduled.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {rosters.map((roster: any) => (
                <div key={roster.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-50 text-blue-600 p-2 rounded-lg text-center min-w-[60px]">
                      <div className="text-xs font-bold uppercase">{new Date(roster.date).toLocaleDateString('en-US', { month: 'short' })}</div>
                      <div className="text-xl font-bold">{new Date(roster.date).getDate()}</div>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 capitalize">{roster.shift?.replace('_', ' ')}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock size={12} />
                        {roster.shift === 'morning' ? '8:00 - 12:00' : 
                         roster.shift === 'afternoon' ? '13:00 - 17:00' : 
                         roster.shift === 'evening' ? '17:00 - 21:00' : 'Full Day'}
                      </p>
                    </div>
                  </div>
                  <div>
                    <span className={`px-3 py-1 text-xs rounded-full ${
                      roster.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                      roster.status === 'present' ? 'bg-green-100 text-green-700' :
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
