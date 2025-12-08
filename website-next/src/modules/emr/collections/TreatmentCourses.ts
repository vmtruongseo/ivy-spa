import { CollectionConfig } from 'payload';
import { canReadMedicalRecords, isAdmin } from '@/lib/access';

const TreatmentCourses: CollectionConfig = {
  slug: 'treatment-courses',
  labels: {
    singular: 'Treatment Course',
    plural: 'Treatment Courses',
  },
  admin: {
    useAsTitle: 'title',
    group: 'EMR', // Changed group
    defaultColumns: ['title', 'customer', 'status', 'progress'],
  },
  versions: {
    drafts: false, // Không cần bản nháp, nhưng cần lưu lịch sử thay đổi
    maxPerDoc: 50, // Lưu 50 phiên bản gần nhất
  },
  access: {
    read: canReadMedicalRecords,
    create: ({ req: { user } }) => {
      if (!user) return false;
      const roles = (user.roles as string[]) || [];
      return roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(r));
    },
    update: ({ req: { user } }) => {
      if (!user) return false;
      const roles = (user.roles as string[]) || [];
      return roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(r));
    },
    delete: isAdmin,
  },
  endpoints: [
    {
      path: '/:id/redeem',
      method: 'post',
      handler: async (req) => {
        const { id } = req.routeParams as { id: string };
        const { payload, user } = req;
        
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

        try {
          let itemId: string | undefined;
          try {
            const body = await (req as any).json();
            itemId = body.itemId;
          } catch (e) {
            // No body or invalid json, ignore
          }

          const course = await payload.findByID({
            collection: 'treatment-courses',
            id,
          });

          if (!course) return Response.json({ error: 'Course not found' }, { status: 404 });
          if (course.status !== 'active') return Response.json({ error: 'Course is not active' }, { status: 400 });

          const policy = (course as any).policy;
          const isUnlimited = policy === 'unlimited';

          // Handle Item Deduction
          let updatedItems = (course as any).items || [];
          let itemRemaining = 0;
          let itemName = 'Session';
          
          if (itemId && updatedItems.length > 0) {
             const itemIndex = updatedItems.findIndex((i: any) => (typeof i.item === 'object' ? i.item.id : i.item) === itemId);
             if (itemIndex === -1) return Response.json({ error: 'Item not found in package' }, { status: 404 });
             
             if (!isUnlimited && updatedItems[itemIndex].remaining <= 0) {
                 return Response.json({ error: 'No sessions remaining for this item' }, { status: 400 });
             }
             
             if (!isUnlimited) {
                 updatedItems[itemIndex].remaining -= 1;
                 itemRemaining = updatedItems[itemIndex].remaining;
             } else {
                 itemRemaining = 9999;
             }
             itemName = typeof updatedItems[itemIndex].item === 'object' ? (updatedItems[itemIndex].item as any).name : 'Item';
          } else {
             // Fallback to legacy logic
              if (!isUnlimited && (course.completedSessions || 0) >= (course.totalSessions || 0)) {
                return Response.json({ error: 'No sessions remaining' }, { status: 400 });
              }
              itemRemaining = isUnlimited ? 9999 : ((course.totalSessions || 0) - (course.completedSessions || 0) - 1);
          }

          // Update Course
          const newCompleted = (course.completedSessions || 0) + 1;
          
          // Check if all items are finished
          let allFinished = false;
          if (!isUnlimited) {
              if (updatedItems.length > 0) {
                  allFinished = updatedItems.every((i: any) => i.remaining <= 0);
              } else {
                  allFinished = newCompleted >= (course.totalSessions || 0);
              }
          }

          await payload.update({
            collection: 'treatment-courses',
            id,
            data: {
              completedSessions: newCompleted,
              items: updatedItems,
              status: allFinished ? 'completed' : 'active',
            } as any,
          });

          // Create Treatment Record (History)
          await payload.create({
            collection: 'treatment-records',
            data: {
              customer: typeof course.customer === 'object' ? course.customer.id : course.customer,
              staff: user.id,
              date: new Date().toISOString(),
              notes: `Redeemed ${itemName}. Total used: ${newCompleted}. Remaining: ${itemRemaining}`,
              status: 'completed',
              diagnosis: 'Routine Session',
              treatment: 'Standard Protocol',
            } as any,
          });

          return Response.json({ success: true, remaining: itemRemaining });
        } catch (error) {
          console.error(error);
          return Response.json({ error: 'Internal Server Error' }, { status: 500 });
        }
      },
    },
  ],
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Course Title', // e.g., "Acne Treatment Plan - Q4 2025"
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      required: true,
      index: true,
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: ['services', 'packages'] as any,
      label: 'Related Service/Package',
    },
    {
      name: 'order',
      type: 'relationship',
      relationTo: 'orders',
      label: 'Source Order',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'classification',
      type: 'select',
      options: [
        { label: 'Wellness', value: 'wellness' },
        { label: 'Clinical', value: 'clinical' },
      ],
      defaultValue: 'clinical',
      required: true,
      admin: {
        description: 'Determines if this is a Medical Record or just a Prepaid Package.',
      },
    },
    {
      name: 'policy',
      type: 'select',
      options: [
        { label: 'Fixed Sessions', value: 'fixed' },
        { label: 'Unlimited / Outcome Based', value: 'unlimited' },
      ],
      defaultValue: 'fixed',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'isOutcomeBased',
      type: 'checkbox',
      label: 'Is Outcome Based?',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'If true, payout is held until status is completed.',
      },
    },
    {
      name: 'payoutStatus',
      type: 'select',
      options: [
        { label: 'Held', value: 'held' },
        { label: 'Released', value: 'released' },
      ],
      defaultValue: 'released', // Default to released for normal packages
      admin: {
        position: 'sidebar',
        description: 'Controls commission release.',
      },
    },
    {
      name: 'outcomeGoal',
      type: 'text',
      label: 'Outcome Goal (for Unlimited Packages)',
      admin: {
        condition: (data, siblingData) => siblingData?.policy === 'unlimited',
        description: 'e.g., "Clear Skin", "Hair Free"',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Planned', value: 'planned' },
        { label: 'Active', value: 'active' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'On Hold', value: 'on-hold' },
      ],
      defaultValue: 'planned',
      required: true,
    },
    {
      name: 'startDate',
      type: 'date',
      required: true,
    },
    {
      name: 'endDate',
      type: 'date',
      label: 'Expected End Date',
    },
    {
      name: 'package',
      type: 'relationship',
      relationTo: 'packages' as any,
      label: 'Source Package',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'items',
      type: 'array',
      label: 'Package Items',
      fields: [
        {
          name: 'item',
          type: 'relationship',
          relationTo: ['services', 'products'],
          required: true,
        },
        {
          name: 'total',
          type: 'number',
          required: true,
          min: 1,
        },
        {
          name: 'remaining',
          type: 'number',
          required: true,
          min: 0,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'totalSessions',
          type: 'number',
          required: true,
          min: 1,
          defaultValue: 1,
        },
        {
          name: 'completedSessions',
          type: 'number',
          defaultValue: 0,
          min: 0,
        },
      ],
    },
    {
      name: 'frequency',
      type: 'text',
      label: 'Frequency (e.g., Every 2 weeks)',
    },
    {
      name: 'notes',
      type: 'textarea',
    },
  ],
};

export default TreatmentCourses;
