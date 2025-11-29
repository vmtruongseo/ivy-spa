'use client'
import { useEffect, useState } from 'react';
import { getLeaderboard } from '../actions/getLeaderboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, TrendingUp, DollarSign } from 'lucide-react';

export function Leaderboard() {
  const [period, setPeriod] = useState<'week' | 'month'>('month');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard(period).then(res => {
      setData(res);
      setLoading(false);
    });
  }, [period]);

  if (loading) return <div className="p-4 text-center text-sm text-gray-500">Loading leaderboard...</div>;

  const renderList = (items: any[], valueKey: string, format: (v: number) => string) => (
    <div className="space-y-4">
      {items.length === 0 && <div className="text-center text-xs text-gray-400 py-4">No data yet</div>}
      {items.map((item, index) => (
        <div key={item.id} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-6 h-6 flex items-center justify-center rounded-full font-bold text-xs ${index === 0 ? 'bg-yellow-100 text-yellow-700' : index === 1 ? 'bg-gray-100 text-gray-700' : index === 2 ? 'bg-orange-100 text-orange-700' : 'text-gray-400'}`}>
              {index + 1}
            </div>
            <Avatar className="h-8 w-8">
              <AvatarImage src={item.avatar} />
              <AvatarFallback>{item.name ? item.name[0] : '?'}</AvatarFallback>
            </Avatar>
            <span className="font-medium text-sm truncate max-w-[120px]">{item.name}</span>
          </div>
          <span className="font-bold text-sm">{format(item[valueKey])}</span>
        </div>
      ))}
    </div>
  );

  const formatCurrency = (val: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(val);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-playfair">Leaderboard</CardTitle>
        <Tabs defaultValue={period} value={period} onValueChange={(v) => setPeriod(v as any)} className="w-[150px]">
          <TabsList className="grid w-full grid-cols-2 h-8">
            <TabsTrigger value="week" className="text-xs">Week</TabsTrigger>
            <TabsTrigger value="month" className="text-xs">Month</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="commission">
          <TabsList className="w-full mb-4">
            <TabsTrigger value="commission" className="flex-1"><DollarSign className="w-4 h-4 mr-2"/> Comm</TabsTrigger>
            <TabsTrigger value="tips" className="flex-1"><TrendingUp className="w-4 h-4 mr-2"/> Tips</TabsTrigger>
            <TabsTrigger value="sales" className="flex-1"><Trophy className="w-4 h-4 mr-2"/> Sales</TabsTrigger>
          </TabsList>
          
          <TabsContent value="commission">
            {renderList(data.topCommission, 'commission', formatCurrency)}
          </TabsContent>
          <TabsContent value="tips">
            {renderList(data.topTips, 'tips', formatCurrency)}
          </TabsContent>
          <TabsContent value="sales">
            {renderList(data.topSales, 'sales', formatCurrency)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
