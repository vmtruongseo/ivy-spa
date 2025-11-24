'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { TrendingUp, DollarSign, ShoppingBag, Calendar } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function RevenueChart() {
  const [period, setPeriod] = useState('month');
  const { data, isLoading } = useSWR(`/api/reports/revenue?period=${period}`, fetcher);

  if (isLoading) return <div className="h-64 flex items-center justify-center text-gray-400">Loading report...</div>;
  if (!data) return <div className="h-64 flex items-center justify-center text-red-400">Failed to load data</div>;

  const { data: chartData, summary } = data;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard 
          title="Potential Revenue" 
          subtitle="(All Bookings)"
          value={formatCurrency(summary.estimatedRevenue)} 
          icon={Calendar}
          className="bg-blue-50 border-blue-100"
          iconColor="text-blue-600"
        />
        <SummaryCard 
          title="Likely Revenue" 
          subtitle="(Confirmed/Checked-in)"
          value={formatCurrency(summary.confirmedRevenue)} 
          icon={TrendingUp}
          className="bg-indigo-50 border-indigo-100"
          iconColor="text-indigo-600"
        />
        <SummaryCard 
          title="Actual Revenue" 
          subtitle="(Paid Orders)"
          value={formatCurrency(summary.totalRevenue)} 
          icon={DollarSign}
          className="bg-emerald-50 border-emerald-100"
          iconColor="text-emerald-600"
        />
        <SummaryCard 
          title="Total Orders" 
          subtitle="(Completed)"
          value={summary.totalOrders} 
          icon={ShoppingBag}
        />
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">Revenue Overview</h3>
          <select 
            value={period} 
            onChange={(e) => setPeriod(e.target.value)}
            className="p-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-[#0ABAB5]"
          >
            <option value="month">This Month</option>
            <option value="last_month">Last Month</option>
          </select>
        </div>
        
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ABAB5" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#0ABAB5" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6B7280', fontSize: 12 }} 
                tickFormatter={(value) => `${value / 1000000}M`}
              />
              <CartesianGrid vertical={false} stroke="#E5E7EB" strokeDasharray="3 3" />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(value: number) => [formatCurrency(value), 'Revenue']}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#0ABAB5" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, subtitle, value, icon: Icon, className, iconColor }: any) {
  return (
    <div className={`p-6 rounded-xl border shadow-sm ${className || 'bg-white border-gray-200'}`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2 rounded-lg ${className ? 'bg-white/50' : 'bg-[#0ABAB5]/10'}`}>
          <Icon className={`w-6 h-6 ${iconColor || 'text-[#0ABAB5]'}`} />
        </div>
      </div>
      <h4 className="text-gray-500 text-sm font-medium">{title}</h4>
      {subtitle && <p className="text-xs text-gray-400 mb-1">{subtitle}</p>}
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );
}
