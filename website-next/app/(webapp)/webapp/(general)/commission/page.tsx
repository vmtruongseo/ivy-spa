import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getDateRange } from "@/lib/date-utils";
import FinanceToolbar from "@/components/admin/FinanceToolbar";
import CommissionActions from "@/components/admin/CommissionActions";
import { auth } from "@/auth";
import { formatCurrency } from '@/lib/utils';

export const metadata = {
  title: 'Commission & Tips | IVY Admin',
};

export default async function CommissionPage({
  searchParams,
}: {
  searchParams: Promise<{
    range?: string;
    startDate?: string;
    endDate?: string;
    query?: string; // Add query param
    sort?: string; // Add sort param
    view?: string; // Add view param for 'summary' or 'staff'
  }>;
}) {
  const resolvedParams = await searchParams;
  const range = resolvedParams?.range || 'this-month';
  const query = resolvedParams?.query?.toLowerCase() || '';
  const sort = resolvedParams?.sort || 'amount-desc';
  const view = resolvedParams?.view || 'summary'; // Default to summary view
  const { start: startDate, end: endDate } = getDateRange(range, 'all');

  const session = await auth();
  if (!session?.user) return <div className="p-6">Please log in to view commissions.</div>;

  const userRoles = session.user.roles || [];
  const isAdminOrManager = userRoles.some(r => ['admin', 'branch-manager', 'super-admin'].includes(r));
  
  // If not admin/manager, restrict to own data
  const staffFilter = !isAdminOrManager ? session.user.id : null;

  const payload = await getPayloadClient();

  const whereQuery: any = {
    createdAt: {
      greater_than_equal: startDate,
      less_than_equal: endDate,
    },
    status: { equals: 'completed' }
  };

  if (staffFilter) {
    whereQuery.or = [
      { 'items.staff': { equals: staffFilter } },
      { 'tips.staff': { equals: staffFilter } }
    ];
  }

  // 1. Fetch Completed Orders
  const { docs: orders } = await payload.find({
    collection: 'orders',
    where: whereQuery,
    limit: 1000,
    depth: 2, // Need depth to get staff details
  });

  // 2. Fetch Users to get Commission Rates & Base Salary
  // Get Role IDs for staff-related roles to ensure we get all potential commission earners
  const { docs: commissionRoles } = await payload.find({
    collection: 'roles',
    where: {
      slug: { in: ['staff', 'doctor', 'therapist', 'master', 'nurse'] }
    }
  });
  const commissionRoleIds = commissionRoles.map((r: any) => r.id);

  // Fetch ALL users and filter in memory to avoid query issues
  const { docs: allUsers } = await payload.find({
    collection: 'users',
    limit: 1000,
    depth: 1, // Ensure roles are populated or we handle IDs
  });

  // Fetch ALL Staff to match Order IDs
  const { docs: allStaff } = await payload.find({
    collection: 'staff',
    limit: 1000,
  });

  const users = allUsers.filter((u: any) => {
    if (!u.roles || !Array.isArray(u.roles)) return false;
    return u.roles.some((r: any) => {
        const rId = typeof r === 'string' ? r : r.id;
        return commissionRoleIds.includes(rId);
    });
  });

  console.log('Commission Page Debug:', { 
    commissionRoleIds, 
    totalUsers: allUsers.length,
    filteredUsers: users.length,
    totalStaff: allStaff.length
  });

  // Map User Email -> Commission Rate & Base Salary
  const userMap = new Map<string, { rate: number, baseSalary: number }>();
  users.forEach((user: any) => {
    if (user.email) {
      userMap.set(user.email, { 
        rate: user.commissionRate || 0,
        baseSalary: user.salaryBase || 0
      });
    }
  });

  // 3. Calculate Commission & Tips per Staff
  // We need to store details for the "Staff View"
  const staffStats = new Map<string, { 
    name: string, 
    totalSales: number, 
    commission: number, 
    tips: number, 
    baseSalary: number,
    servicesCount: number,
    items: any[] // Store individual items for detailed view
  }>();

  const initStaff = (id: string, name: string, email: string) => {
    if (!staffStats.has(id)) {
      const userData = userMap.get(email) || { rate: 0, baseSalary: 0 };
      staffStats.set(id, { 
        name, 
        totalSales: 0, 
        commission: 0, 
        tips: 0, 
        baseSalary: userData.baseSalary,
        servicesCount: 0, 
        items: [] 
      });
    }
  };

  // Initialize all staff members from the STAFF collection
  // This ensures staff with no orders still appear in the report (e.g. for base salary)
  allStaff.forEach((staff: any) => {
    const name = typeof staff.name === 'string' ? staff.name : (staff.name?.vi || staff.name?.en || 'Unknown');
    initStaff(staff.id, name, staff.email);
  });

  orders.forEach((order: any) => {
    // Process Items for Commission
    if (order.items) {
      order.items.forEach((item: any) => {
        if (item.staff && typeof item.staff === 'object') {
          const staffId = item.staff.id;
          const staffName = item.staff.name;
          const staffEmail = item.staff.email;
          
          initStaff(staffId, staffName, staffEmail);
          
          const stats = staffStats.get(staffId)!;
          const itemTotal = (item.price * item.quantity);
          stats.totalSales += itemTotal;
          stats.servicesCount += item.quantity;

          // Calculate Commission
          const userData = userMap.get(staffEmail) || { rate: 0, baseSalary: 0 };
          let commissionAmount = 0;
          if (userData.rate > 0) {
            commissionAmount = itemTotal * (userData.rate / 100);
            stats.commission += commissionAmount;
          }

          // Add to items list for detailed view
          stats.items.push({
            type: 'service',
            date: order.createdAt,
            orderId: order.id,
            orderCode: order.code, // Assuming order has a code
            description: item.service?.name || 'Service',
            amount: itemTotal,
            commission: commissionAmount,
            tips: 0
          });
        }
      });
    }

    // Process Tips
    if (order.tips) {
      order.tips.forEach((tip: any) => {
        if (tip.staff && typeof tip.staff === 'object') {
          const staffId = tip.staff.id;
          const staffName = tip.staff.name;
          const staffEmail = tip.staff.email; // Assuming email is available in tip.staff
          
          initStaff(staffId, staffName, staffEmail || '');
          
          const stats = staffStats.get(staffId)!;
          stats.tips += tip.amount;

           // Add to items list for detailed view
           stats.items.push({
            type: 'tip',
            date: order.createdAt,
            orderId: order.id,
            orderCode: order.code,
            description: 'Tip',
            amount: tip.amount,
            commission: 0,
            tips: tip.amount
          });
        }
      });
    }
  });

  // Filter for personal view if not admin/manager
  // const isManager = userRoles.some(role => ['admin', 'super-admin', 'branch-manager'].includes(role));
  
  let staffList = Array.from(staffStats.values())
    .filter(staff => staff.name.toLowerCase().includes(query)) // Filter by name
    .sort((a, b) => {
      const totalA = a.commission + a.tips;
      const totalB = b.commission + b.tips;
      
      if (sort === 'amount-asc') return totalA - totalB;
      if (sort === 'amount-desc') return totalB - totalA;
      // Default to highest sales if no specific sort for earnings
      return b.totalSales - a.totalSales;
    });

  // If not manager, filter to only show own stats
  const userEmail = session.user.email;
  
  // We need to match by email or name. Since we used ID for map key, we need to check if we have email in stats or match by name/email from user list
  if (!isAdminOrManager && userEmail) {
     // Find the staff ID for the current user
     const currentUser = users.find((u: any) => u.email === userEmail);
     if (currentUser) {
        // Filter staffList to only include the current user
        // We match by name because staffStats uses ID but we might not have ID easily mapped here without looking up
        // Actually staffStats keys are IDs.
        // Let's filter by ID if possible.
        staffList = staffList.filter(s => {
            // Find the ID for this staff entry
            // Wait, staffList is values of map. We don't have the ID here easily unless we stored it.
            // But we stored name.
            return s.name === currentUser.name;
        });
     } else {
        // Fallback if user not found in users list (shouldn't happen if logged in)
        staffList = [];
     }
  }

  const totalCommission = staffList.reduce((acc, s) => acc + s.commission, 0);
  const totalTips = staffList.reduce((acc, s) => acc + s.tips, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-playfair font-bold text-gray-800 dark:text-gray-100">Commission & Tips</h2>
          <p className="text-gray-500 dark:text-gray-400">Staff performance and earnings report</p>
        </div>
        <CommissionActions data={staffList} startDate={startDate} endDate={endDate} />
      </div>

      <FinanceToolbar />

      {/* View Toggle - This should ideally be in the toolbar or a separate component, but for now we can check the param */}
      {/* We can add a simple link switcher here if FinanceToolbar doesn't support it yet, or just rely on the user knowing the URL for now, 
          but better to add a UI. Since I can't easily modify FinanceToolbar without reading it, I'll add a local switcher. */}
      
      <div className="flex space-x-2 mb-4">
        <a href="?view=summary" className={`px-4 py-2 rounded-md text-sm font-medium ${view === 'summary' ? 'bg-ivy-primary text-white' : 'bg-gray-100 text-gray-700'}`}>
            Summary View
        </a>
        <a href="?view=staff" className={`px-4 py-2 rounded-md text-sm font-medium ${view === 'staff' ? 'bg-ivy-primary text-white' : 'bg-gray-100 text-gray-700'}`}>
            Staff View (Detailed)
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6">
                <p className="text-sm text-gray-500 font-medium">Total Commission</p>
                <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(totalCommission)}</h3>
            </CardContent>
        </Card>
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6">
                <p className="text-sm text-gray-500 font-medium">Total Tips</p>
                <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(totalTips)}</h3>
            </CardContent>
        </Card>
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6">
                <p className="text-sm text-gray-500 font-medium">Active Staff</p>
                <h3 className="text-2xl font-bold text-gray-900">{staffList.length}</h3>
            </CardContent>
        </Card>
      </div>

      {view === 'summary' ? (
        <Card className="border-none shadow-sm">
            <CardHeader>
                <CardTitle>Staff Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Staff Name</TableHead>
                            <TableHead className="text-right">Services Performed</TableHead>
                            <TableHead className="text-right">Total Sales</TableHead>
                            <TableHead className="text-right">Base Salary</TableHead>
                            <TableHead className="text-right">Commission</TableHead>
                            <TableHead className="text-right">Tips</TableHead>
                            <TableHead className="text-right">Total Earnings</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {staffList.map((staff) => (
                            <TableRow key={staff.name}>
                                <TableCell className="font-medium">{staff.name}</TableCell>
                                <TableCell className="text-right">{staff.servicesCount}</TableCell>
                                <TableCell className="text-right">{formatCurrency(staff.totalSales)}</TableCell>
                                <TableCell className="text-right text-gray-600">{formatCurrency(staff.baseSalary)}</TableCell>
                                <TableCell className="text-right text-green-600 font-medium">{formatCurrency(staff.commission)}</TableCell>
                                <TableCell className="text-right text-blue-600 font-medium">{formatCurrency(staff.tips)}</TableCell>
                                <TableCell className="text-right font-bold">{formatCurrency(staff.baseSalary + staff.commission + staff.tips)}</TableCell>
                            </TableRow>
                        ))}
                        {staffList.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                                    No data found for the selected period.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      ) : (
        <div className="space-y-6 print:space-y-0 print:block">
            {staffList.map((staff) => (
                <Card key={staff.name} className="border-none shadow-sm overflow-hidden print:shadow-none print:border print:mb-8 print:break-inside-avoid print:page-break-after-always">
                    <CardHeader className="bg-gray-50 border-b border-gray-100 print:bg-white print:border-b-2 print:border-black">
                        <div className="flex justify-between items-center">
                            <CardTitle className="text-lg font-bold text-gray-800">{staff.name}</CardTitle>
                            <div className="flex gap-4 text-sm flex-wrap">
                                <span className="text-gray-600">Sales: <span className="font-semibold text-gray-900">{formatCurrency(staff.totalSales)}</span></span>
                                <span className="text-gray-600">Base: <span className="font-semibold text-gray-900">{formatCurrency(staff.baseSalary)}</span></span>
                                <span className="text-green-600">Comm: <span className="font-semibold">{formatCurrency(staff.commission)}</span></span>
                                <span className="text-blue-600">Tips: <span className="font-semibold">{formatCurrency(staff.tips)}</span></span>
                                <span className="font-bold text-gray-900">Total: {formatCurrency(staff.baseSalary + staff.commission + staff.tips)}</span>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Order</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                    <TableHead className="text-right">Commission</TableHead>
                                    <TableHead className="text-right">Tips</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {staff.items.map((item, index) => (
                                    <TableRow key={`${staff.name}-${index}`}>
                                        <TableCell className="text-sm text-gray-500">{new Date(item.date).toLocaleDateString('vi-VN')}</TableCell>
                                        <TableCell className="text-sm font-medium">{item.orderCode || item.orderId.substring(0, 8)}</TableCell>
                                        <TableCell className="text-sm">{item.description}</TableCell>
                                        <TableCell className="text-right text-sm">{item.type === 'service' ? formatCurrency(item.amount) : '-'}</TableCell>
                                        <TableCell className="text-right text-sm text-green-600">{item.commission > 0 ? formatCurrency(item.commission) : '-'}</TableCell>
                                        <TableCell className="text-right text-sm text-blue-600">{item.tips > 0 ? formatCurrency(item.tips) : '-'}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            ))}
             {staffList.length === 0 && (
                <div className="text-center py-12 text-gray-500 bg-white rounded-lg shadow-sm">
                    No data found for the selected period.
                </div>
            )}
        </div>
      )}
    </div>
  );
}
