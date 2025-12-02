import { CollectionConfig } from 'payload';
import { isSelfOrAdmin, isAdmin, isBranchManager } from '@/lib/access';
import { eachDayOfInterval, format } from 'date-fns';

const LeaveRequests: CollectionConfig = {
  slug: 'leave-requests',
  admin: {
    group: 'Service Ops',
    useAsTitle: 'reason',
    defaultColumns: ['staff', 'type', 'startDate', 'endDate', 'status'],
  },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (operation === 'update' && doc.status === 'approved' && previousDoc.status !== 'approved') {
          try {
            const start = new Date(doc.startDate);
            const end = new Date(doc.endDate);
            const days = eachDayOfInterval({ start, end });

            for (const day of days) {
              const dateStr = format(day, 'yyyy-MM-dd');
              
              // Check if attendance already exists
              const existing = await req.payload.find({
                collection: 'attendance',
                where: {
                  and: [
                    { staff: { equals: doc.staff } },
                    { date: { equals: dateStr } },
                  ],
                },
              });

              if (existing.totalDocs === 0) {
                await req.payload.create({
                  collection: 'attendance',
                  data: {
                    staff: doc.staff,
                    date: dateStr,
                    status: 'leave',
                    notes: `Leave Request: ${doc.type} - ${doc.reason}`,
                    checkInTime: new Date(day.setHours(9, 0, 0)).toISOString(), // Dummy time
                    checkOutTime: new Date(day.setHours(17, 0, 0)).toISOString(), // Dummy time
                  },
                });
              }
            }
          } catch (error) {
            req.payload.logger.error(`Failed to auto-create attendance for leave request ${doc.id}: ${error}`);
          }
        }
      },
    ],
  },
  access: {
    read: isSelfOrAdmin,
    create: isSelfOrAdmin,
    update: isSelfOrAdmin, // Staff can update draft, Managers can update status
    delete: isAdmin,
  },
  fields: [
    {
      name: 'staff',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      defaultValue: ({ user }: any) => user?.id,
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Annual Leave', value: 'annual' },
        { label: 'Sick Leave', value: 'sick' },
        { label: 'Unpaid Leave', value: 'unpaid' },
        { label: 'Maternity/Paternity', value: 'parental' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'startDate',
      type: 'date',
      required: true,
    },
    {
      name: 'endDate',
      type: 'date',
      required: true,
    },
    {
      name: 'reason',
      type: 'textarea',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      access: {
        update: async (args) => (await isAdmin(args as any) as boolean) || (await isBranchManager(args as any) as boolean),
      },
    },
    {
      name: 'approver',
      type: 'relationship',
      relationTo: 'users',
      access: {
        update: async (args) => (await isAdmin(args as any) as boolean) || (await isBranchManager(args as any) as boolean),
      },
    },
    {
      name: 'rejectionReason',
      type: 'text',
      admin: {
        condition: (_, siblingData) => siblingData?.status === 'rejected',
      },
    },
  ],
};

export default LeaveRequests;
