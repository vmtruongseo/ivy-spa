import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { format } from 'date-fns';

export async function POST(req: NextRequest) {
  try {
    const { period } = await req.json();

    if (!period) {
      return NextResponse.json({ error: 'Period is required' }, { status: 400 });
    }

    const payload = await getPayloadClient();

    // Fetch payroll records for the period
    const payrolls = await payload.find({
      collection: 'payrolls',
      where: {
        period: { equals: period },
      },
      limit: 1000,
    });

    if (payrolls.docs.length === 0) {
      return NextResponse.json({ error: 'No payroll records found for this period' }, { status: 404 });
    }

    // Collect emails to fetch Staff profiles
    const userEmails = payrolls.docs
      .map((p: any) => (typeof p.staff === 'object' ? p.staff.email : null))
      .filter(Boolean);

    // Fetch Staff profiles with bank info
    const staffProfiles = await payload.find({
      collection: 'staff',
      where: {
        email: { in: userEmails },
      },
      limit: 1000,
    });

    // Create a map for quick lookup
    const staffMap = new Map();
    staffProfiles.docs.forEach((s: any) => {
      if (s.email) staffMap.set(s.email, s);
    });

    // Generate CSV content
    const headers = ['Staff Name', 'Staff Email', 'Bank Name', 'Account Name', 'Account Number', 'Branch Code', 'Amount', 'Currency', 'Description'];
    const rows = payrolls.docs.map((record: any) => {
      const user = typeof record.staff === 'object' ? record.staff : {};
      const staffName = user.name || 'Unknown';
      const staffEmail = user.email || '';
      
      const staffProfile = staffMap.get(staffEmail);
      const bankInfo = staffProfile?.bankInfo || {};

      const bankName = bankInfo.bankName || '';
      const accountName = bankInfo.accountName || '';
      const accountNumber = bankInfo.accountNumber || '';
      const branchCode = bankInfo.branchCode || '';
      
      const amount = record.totalSalary || 0;
      const description = `Salary ${period}`;

      return [
        `"${staffName}"`,
        `"${staffEmail}"`,
        `"${bankName}"`,
        `"${accountName}"`,
        `"${accountNumber}"`,
        `"${branchCode}"`,
        amount.toFixed(2),
        'CAD', // Default currency
        `"${description}"`
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="payroll-export-${period}.csv"`,
      },
    });

  } catch (error: any) {
    console.error('Export error:', error);
    return NextResponse.json({ error: error.message || 'Failed to export' }, { status: 500 });
  }
}
