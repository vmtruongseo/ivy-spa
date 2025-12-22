import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import StaffListClient from './_components/StaffListClient';
import AttendanceManager from './_components/AttendanceManager';
import StaffTabs from './_components/StaffTabs';
import RosterCalendar from '@/modules/service-ops/components/Staff/RosterCalendar';
import LeaveManager from '@/modules/service-ops/components/Staff/LeaveManager';
import PayrollManager from '@/modules/service-ops/components/Payroll/PayrollManager';
import { startOfWeek, endOfWeek, format } from 'date-fns';

export const metadata = {
  title: 'Staff Management | IVY Admin',
};

export default async function StaffPage({
  searchParams,
}: {
  searchParams: Promise<{
    query?: string;
    page?: string;
    tab?: string;
    date?: string;
    status?: string;
    period?: string;
    location?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query || '';
  const page = Number(resolvedParams?.page) || 1;
  const tab = resolvedParams?.tab || 'staff';
  const date = resolvedParams?.date;
  const status = resolvedParams?.status;
  const period = resolvedParams?.period || format(new Date(), 'yyyy-MM');
  const limit = 12;

  const payload = await getPayloadClient();

  const location = resolvedParams?.location;

  // Fetch Locations for filter
  const { docs: locations } = await payload.find({
    collection: 'locations',
    sort: 'name',
    limit: 100,
  });

  // Staff Data Fetch
  let staffData: any[] = [];
  let staffTotalPages = 0;

  // Fetch staff for 'staff' tab OR 'roster' tab (roster needs staff list)
  if (tab === 'staff' || tab === 'roster') {
    const where: any = {};
    if (query) {
      where['or'] = [
        { 'name.vi': { like: query } },
        { 'name.en': { like: query } },
        { email: { like: query } },
      ];
    }

    if (location && location !== 'all') {
      where['location'] = { equals: location };
    }

    const { docs, totalPages } = await payload.find({
      collection: 'staff',
      where,
      page: tab === 'roster' ? 1 : page, // For roster, we try to get all (or first batch)
      limit: tab === 'roster' ? 100 : limit, // Higher limit for roster view
      sort: 'name',
      depth: 1,
    });
    staffData = docs;
    staffTotalPages = totalPages;
  }

  // Attendance Data Fetch
  let attendanceData: any[] = [];
  let attendanceTotalPages = 0;

  if (tab === 'attendance') {
    const where: any = {};
    if (date) where.date = { equals: date };
    if (status && status !== 'all') where.status = { equals: status };

    const { docs, totalPages } = await payload.find({
      collection: 'attendance',
      where,
      page,
      limit,
      sort: '-date',
      depth: 1,
    });
    attendanceData = docs;
    attendanceTotalPages = totalPages;
  }

  // Roster Data Fetch
  let rosterData: any[] = [];
  let currentDate = new Date();

  if (tab === 'roster') {
    const dateParam = date ? new Date(date) : new Date();
    currentDate = dateParam;
    const start = startOfWeek(dateParam, { weekStartsOn: 1 }); // Monday start
    const end = endOfWeek(dateParam, { weekStartsOn: 1 });

    const { docs } = await payload.find({
      collection: 'rosters',
      where: {
        and: [
          { date: { greater_than_equal: format(start, 'yyyy-MM-dd') } },
          { date: { less_than_equal: format(end, 'yyyy-MM-dd') } },
        ],
      },
      limit: 500, // Fetch enough for the week
      depth: 1,
    });
    rosterData = docs;
  }

  // Leave Data Fetch
  let leaveData: any[] = [];
  let leaveTotalPages = 0;

  if (tab === 'leave') {
    const where: any = {};
    if (status && status !== 'all') where.status = { equals: status };
    // Filter by staff if query is present? Maybe later.

    const { docs, totalPages } = await payload.find({
      collection: 'leave-requests' as any,
      where,
      page,
      limit,
      sort: '-createdAt',
      depth: 1,
    });
    leaveData = docs;
    leaveTotalPages = totalPages;
  }

  // Payroll Data Fetch
  let payrollData: any[] = [];
  let payrollTotalPages = 0;

  if (tab === 'payroll') {
    const where: any = {};
    if (period) where.period = { equals: period };

    const { docs, totalPages } = await payload.find({
      collection: 'payrolls',
      where,
      page,
      limit,
      sort: 'staff',
      depth: 1,
    });
    payrollData = docs;
    payrollTotalPages = totalPages;
  }

  return (
    <div className="h-[calc(100vh-6rem)] p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-playfair font-bold text-gray-900">Staff Management</h1>
        <p className="text-gray-500">Manage staff members, roles, and permissions.</p>
      </div>

      <StaffTabs />

      {tab === 'staff' && (
        <StaffListClient
          data={staffData as any}
          totalPages={staffTotalPages}
          currentPage={page}
          locations={locations}
        />
      )}

      {tab === 'attendance' && (
        <AttendanceManager
          data={attendanceData as any}
          totalPages={attendanceTotalPages}
          currentPage={page}
        />
      )}

      {tab === 'roster' && (
        <RosterCalendar
          staffList={staffData as any}
          rosters={rosterData as any}
          currentDate={currentDate}
        />
      )}

      {tab === 'leave' && (
        <LeaveManager
          data={leaveData}
          totalPages={leaveTotalPages}
          currentPage={page}
        />
      )}

      {tab === 'payroll' && (
        <PayrollManager
          data={payrollData}
          totalPages={payrollTotalPages}
          currentPage={page}
        />
      )}
    </div>
  );
}
