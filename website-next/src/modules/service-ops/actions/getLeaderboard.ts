'use server'
import { getPayloadClient } from '@/lib/payload';

export async function getLeaderboard(period: 'week' | 'month' = 'month') {
  const payload = await getPayloadClient();
  
  // Calculate date range
  const now = new Date();
  const startDate = new Date();
  if (period === 'week') {
    startDate.setDate(now.getDate() - 7);
  } else {
    startDate.setDate(1); // Start of current month
  }

  // Fetch Commission Records
  const commissions = await payload.find({
    collection: 'commission-records',
    where: {
      createdAt: {
        greater_than_equal: startDate.toISOString(),
      },
    },
    depth: 1,
    limit: 1000,
  });

  // Aggregate by Staff
  const staffStats: Record<string, { name: string, commission: number, tips: number, sales: number, avatar?: string }> = {};

  for (const record of commissions.docs) {
    const staff = record.staff;
    if (!staff || typeof staff !== 'object') continue;

    const staffId = staff.id;
    const staffName = staff.name;
    // @ts-ignore
    const avatar = staff.imageUrl || (staff.image?.url);

    if (!staffStats[staffId]) {
      staffStats[staffId] = { name: staffName, commission: 0, tips: 0, sales: 0, avatar };
    }
    staffStats[staffId].commission += record.amount;
    staffStats[staffId].sales += record.saleValue || 0;
  }

  // Fetch Tip Records
  const tips = await payload.find({
    collection: 'tip-records',
    where: {
      createdAt: {
        greater_than_equal: startDate.toISOString(),
      },
    },
    depth: 1,
    limit: 1000,
  });

  for (const record of tips.docs) {
    // Tips can have multiple staff
    const staffList = Array.isArray(record.staff) ? record.staff : [record.staff];
    if (staffList.length === 0) continue;
    
    const amountPerStaff = record.amount / staffList.length;

    for (const staff of staffList) {
        if (!staff || typeof staff !== 'object') continue;
        
        const staffId = staff.id;
        
        if (!staffStats[staffId]) {
             // @ts-ignore
             const avatar = staff.imageUrl || (staff.image?.url);
             staffStats[staffId] = { name: staff.name, commission: 0, tips: 0, sales: 0, avatar };
        }
        staffStats[staffId].tips += amountPerStaff;
    }
  }

  // Convert to array and sort
  const leaderboard = Object.entries(staffStats).map(([id, stats]) => ({
    id,
    ...stats,
  }));

  return {
    topCommission: [...leaderboard].sort((a, b) => b.commission - a.commission).slice(0, 5),
    topTips: [...leaderboard].sort((a, b) => b.tips - a.tips).slice(0, 5),
    topSales: [...leaderboard].sort((a, b) => b.sales - a.sales).slice(0, 5),
  };
}
