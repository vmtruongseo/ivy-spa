import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { auth } from "@/auth";
import AttendanceControls from "@/components/staff/AttendanceControls";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";

export const metadata = {
  title: 'My Attendance | IVY Webapp',
};

export default async function AttendancePage() {
  const session = await auth();
  if (!session?.user) return <div>Unauthorized</div>;

  const payload = await getPayloadClient();
  const today = new Date().toISOString().split('T')[0];

  // Fetch today's record
  const { docs: todayRecords } = await payload.find({
      collection: 'attendance',
      where: {
          staff: { equals: session.user.id },
          date: { equals: today }
      }
  });

  // Fetch history
  const { docs: history } = await payload.find({
      collection: 'attendance',
      where: {
          staff: { equals: session.user.id }
      },
      sort: '-date',
      limit: 30
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-playfair font-bold text-gray-900">My Attendance</h1>
        <p className="text-gray-500">Track your work hours and shifts.</p>
      </div>

      <AttendanceControls todayRecord={todayRecords[0] || null} />

      <Card>
          <CardHeader>
              <CardTitle>Recent History</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Check In</TableHead>
                        <TableHead>Check Out</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Hours</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {history.map((record: any) => {
                        let hours = '-';
                        if (record.checkInTime && record.checkOutTime) {
                            const start = new Date(record.checkInTime).getTime();
                            const end = new Date(record.checkOutTime).getTime();
                            hours = ((end - start) / (1000 * 60 * 60)).toFixed(2);
                        }

                        return (
                            <TableRow key={record.id}>
                                <TableCell>{format(new Date(record.date), 'dd/MM/yyyy')}</TableCell>
                                <TableCell>{record.checkInTime ? format(new Date(record.checkInTime), 'HH:mm') : '-'}</TableCell>
                                <TableCell>{record.checkOutTime ? format(new Date(record.checkOutTime), 'HH:mm') : '-'}</TableCell>
                                <TableCell className="capitalize">{record.status}</TableCell>
                                <TableCell>{hours}</TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
          </CardContent>
      </Card>
    </div>
  );
}
