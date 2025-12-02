import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { format } from 'date-fns';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');
    const status = searchParams.get('status');

    const payload = await getPayloadClient();

    const where: any = {};
    if (date) where.date = { equals: date };
    if (status && status !== 'all') where.status = { equals: status };

    // Fetch all matching records (no pagination)
    const { docs } = await payload.find({
      collection: 'attendance',
      where,
      limit: 1000, // Reasonable limit for export
      sort: '-date',
      depth: 1,
    });

    // Generate CSV
    const headers = ['Date', 'Staff Name', 'Staff Email', 'Check In', 'Check Out', 'Status', 'Notes'];
    const rows = docs.map((record: any) => {
      const staffName = typeof record.staff === 'object' ? (record.staff.name?.en || record.staff.email) : 'Unknown';
      const staffEmail = typeof record.staff === 'object' ? record.staff.email : '';
      
      return [
        record.date,
        staffName,
        staffEmail,
        record.checkInTime ? format(new Date(record.checkInTime), 'HH:mm:ss') : '',
        record.checkOutTime ? format(new Date(record.checkOutTime), 'HH:mm:ss') : '',
        record.status,
        record.notes || ''
      ].map(field => `"${field}"`).join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="attendance-export-${format(new Date(), 'yyyy-MM-dd')}.csv"`,
      },
    });

  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Failed to export data' }, { status: 500 });
  }
}
