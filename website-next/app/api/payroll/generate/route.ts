import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { startOfMonth, endOfMonth, parseISO, differenceInHours } from 'date-fns';

export async function POST(req: NextRequest) {
  try {
    const { period } = await req.json(); // e.g., "2025-11"

    if (!period) {
      return NextResponse.json({ error: 'Period is required' }, { status: 400 });
    }

    const payload = await getPayloadClient();
    const startDate = startOfMonth(parseISO(`${period}-01`));
    const endDate = endOfMonth(parseISO(`${period}-01`));

    // 1. Get Role IDs for staff roles
    const targetRoles = ['staff', 'therapist', 'doctor', 'nurse', 'receptionist', 'branch-manager'];
    const rolesQuery = await payload.find({
      collection: 'roles',
      where: {
        slug: { in: targetRoles },
      },
    });
    const roleIds = rolesQuery.docs.map(role => role.id);

    if (roleIds.length === 0) {
      console.warn('No staff roles found in database');
      return NextResponse.json({ count: 0, message: "No matching roles found" });
    }

    // 2. Get all staff users
    const users = await payload.find({
      collection: 'users',
      where: {
        roles: {
          in: roleIds,
        },
      },
      limit: 1000,
    });

    const results: any[] = [];

    for (const user of users.docs) {
      // 2. Calculate Total Hours from Attendance
      const attendance = await payload.find({
        collection: 'attendance',
        where: {
          and: [
            { staff: { equals: user.id } },
            { date: { greater_than_equal: startDate.toISOString() } },
            { date: { less_than_equal: endDate.toISOString() } },
          ],
        },
        limit: 100,
      });

      let totalHours = 0;
      attendance.docs.forEach((record: any) => {
        if (record.checkInTime && record.checkOutTime) {
          const hours = differenceInHours(new Date(record.checkOutTime), new Date(record.checkInTime));
          totalHours += hours > 0 ? hours : 0;
        }
      });

      // 3. Find linked Staff Profile (by email)
      let commissionAmount = 0;
      let tipsAmount = 0;
      let baseSalary = 0;
      let hourlyRate = 0;

      if (user.email) {
        const staffProfile = await payload.find({
          collection: 'staff',
          where: {
            email: { equals: user.email },
          },
          limit: 1,
        });

        if (staffProfile.docs.length > 0) {
          const profile = staffProfile.docs[0];
          const staffId = profile.id;

          // Get Payroll Config
          if (profile.payrollConfig) {
            hourlyRate = profile.payrollConfig.hourlyRate || 0;
            if (profile.payrollConfig.baseSalary) {
              baseSalary = profile.payrollConfig.baseSalary;
            } else if (hourlyRate > 0) {
              baseSalary = hourlyRate * totalHours;
            }
          }

          // 4. Calculate Commissions
          const commissions = await payload.find({
            collection: 'commission-records',
            where: {
              and: [
                { staff: { equals: staffId } },
                { status: { equals: 'approved' } },
                { payoutDate: { greater_than_equal: startDate.toISOString() } },
                { payoutDate: { less_than_equal: endDate.toISOString() } },
              ],
            },
            limit: 1000,
          });

          commissionAmount = commissions.docs.reduce((sum: number, rec: any) => sum + (rec.amount || 0), 0);

          // 5. Calculate Tips (Held by Spa)
          const tips = await payload.find({
            collection: 'tip-records',
            where: {
              and: [
                { staff: { equals: staffId } },
                { payoutStatus: { equals: 'held_by_spa' } },
                { createdAt: { greater_than_equal: startDate.toISOString() } },
                { createdAt: { less_than_equal: endDate.toISOString() } },
              ],
            },
            limit: 1000,
          });

          tipsAmount = tips.docs.reduce((sum: number, rec: any) => sum + (rec.amount || 0), 0);
        }
      }

      // 6. Upsert Payroll Record
      // Check if exists
      const existingPayroll = await payload.find({
        collection: 'payrolls',
        where: {
          and: [
            { staff: { equals: user.id } },
            { period: { equals: period } },
          ],
        },
        limit: 1,
      });

      let payrollRecord;

      if (existingPayroll.docs.length > 0) {
        payrollRecord = await payload.update({
          collection: 'payrolls',
          id: existingPayroll.docs[0].id,
          data: {
            totalHours,
            commissionAmount,
            tipsAmount,
            baseSalary, // Update base salary based on latest config/hours
            hourlyRate,
          },
        });
      } else {
        payrollRecord = await payload.create({
          collection: 'payrolls',
          data: {
            period,
            staff: user.id,
            baseSalary,
            hourlyRate,
            commissionAmount,
            tipsAmount,
            totalHours,
            status: 'draft',
          },
        });
      }

      results.push(payrollRecord);
    }

    return NextResponse.json({ success: true, count: results.length, results });

  } catch (error) {
    console.error('Payroll generation error:', error);
    return NextResponse.json({ error: 'Failed to generate payroll' }, { status: 500 });
  }
}
