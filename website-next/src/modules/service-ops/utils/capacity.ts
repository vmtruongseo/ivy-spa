import { Payload } from 'payload';
import { User, Service, Staff } from '@/payload-types';

interface CapacityCheckResult {
  available: boolean;
  reason?: string;
  currentLoad?: number;
  maxCapacity?: number;
}

/**
 * Checks if a specific staff member is available for a given time slot and service cost.
 */
export async function checkStaffAvailability(
  payload: Payload,
  staffId: string,
  startTime: Date,
  endTime: Date,
  serviceCost: number = 1.0
): Promise<CapacityCheckResult> {
  // 1. Fetch Staff to get User ID
  const staff = await payload.findByID({
    collection: 'staff',
    id: staffId,
    depth: 1,
  }) as unknown as Staff;

  if (!staff || !staff.user) {
    return { available: false, reason: 'Staff or User not found' };
  }

  const userId = typeof staff.user === 'object' ? staff.user.id : staff.user;
  const user = await payload.findByID({ collection: 'users', id: userId }) as unknown as User;
  
  // 2. Get Capacity Config
  const maxConcurrent = user.staffConfig?.maxConcurrentCustomers || 1;
  
  // 3. Fetch Overlapping Bookings
  const bookings = await payload.find({
    collection: 'bookings',
    where: {
      and: [
        { staff: { equals: staffId } },
        { status: { not_equals: 'cancelled' } },
        { status: { not_equals: 'completed' } },
        { status: { not_equals: 'no-show' } },
        {
            and: [
                { startTime: { less_than: endTime.toISOString() } },
                { endTime: { greater_than: startTime.toISOString() } }
            ]
        }
      ]
    },
    depth: 1,
  });

  // 4. Calculate Current Load
  let currentLoad = 0;
  
  for (const booking of bookings.docs) {
      // Get service cost for this booking
      const services = Array.isArray(booking.service) ? booking.service : [booking.service];
      
      for (const s of services) {
          let cost = 1.0;
          if (typeof s === 'object' && s !== null) {
              // Cast to Service type to access capacityConfig
              const serviceObj = s as unknown as Service;
              cost = serviceObj.capacityConfig?.cost ?? 1.0;
          } else if (typeof s === 'string') {
              const serviceObj = await payload.findByID({ collection: 'services', id: s }) as unknown as Service;
              cost = serviceObj.capacityConfig?.cost ?? 1.0;
          }
          currentLoad += cost;
      }
  }

  // 5. Check Availability
  const newLoad = currentLoad + serviceCost;
  
  if (newLoad <= maxConcurrent) {
      return { available: true, currentLoad, maxCapacity: maxConcurrent };
  } else {
      return { available: false, reason: 'Capacity exceeded', currentLoad, maxCapacity: maxConcurrent };
  }
}
