import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AttendanceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let attendance;
  try {
    attendance = await payload.findByID({
      collection: 'attendance',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!attendance) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Attendance #${attendance.id}`}
        description={`Date: ${new Date(attendance.date).toLocaleDateString()}`}
        backHref="/webapp/staff/attendance"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Staff:</span> {typeof attendance.staff === 'object' ? attendance.staff?.name : attendance.staff}
            </div>
            <div>
              <span className="font-semibold">Status:</span> <Badge>{attendance.status}</Badge>
            </div>
            <div>
              <span className="font-semibold">Check In:</span> {new Date(attendance.checkInTime).toLocaleTimeString()}
            </div>
             <div>
              <span className="font-semibold">Check Out:</span> {attendance.checkOutTime ? new Date(attendance.checkOutTime).toLocaleTimeString() : 'Active'}
            </div>
             <div>
              <span className="font-semibold">Location:</span> {typeof attendance.location === 'object' ? attendance.location?.name : attendance.location}
            </div>
             <div>
              <span className="font-semibold">Notes:</span>
              <p className="mt-1 text-sm text-gray-600">{attendance.notes}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(attendance, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
