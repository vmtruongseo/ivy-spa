import { CollectionBeforeChangeHook } from 'payload';
import { APIError } from 'payload';

export const checkContraindications: CollectionBeforeChangeHook = async ({
  data,
  req,
  operation,
}) => {
  // Only run on create or update
  if (operation !== 'create' && operation !== 'update') return data;

  let customerId: string | undefined;
  
  // Resolve Customer ID
  if (data.customer) {
      if (typeof data.customer === 'string') {
          customerId = data.customer;
      } else if (typeof data.customer === 'object') {
          // Check if it's a relationship with ID
          if ('id' in data.customer) {
              customerId = (data.customer as any).id;
          } 
          // Check if it's the Bookings customer group with phone
          else if ('phone' in data.customer) {
              const phone = (data.customer as any).phone;
              if (phone) {
                  try {
                    const found = await req.payload.find({
                        collection: 'customers',
                        where: { phone: { equals: phone } },
                        limit: 1,
                    });
                    if (found.docs.length > 0) {
                        customerId = found.docs[0].id;
                    }
                  } catch (e) {
                      // Ignore
                  }
              }
          }
      }
  }
  
  // Collect all service IDs to check
  let serviceIds: string[] = [];

  // 1. Check direct service field (if exists and is array or single)
  if (data.service) {
    if (Array.isArray(data.service)) {
        serviceIds = data.service.map((s: any) => typeof s === 'object' ? s.id : s);
    } else {
        serviceIds = [typeof data.service === 'object' ? data.service.id : data.service];
    }
  }

  // 2. Check booking field (if no services found yet or to supplement)
  if (serviceIds.length === 0 && data.booking) {
    const bookingId = typeof data.booking === 'object' ? data.booking.id : data.booking;
    try {
      const booking = await req.payload.findByID({
        collection: 'bookings',
        id: bookingId,
      });
      if (booking) {
        // If customerId not found yet, try to find from booking
        if (!customerId && booking.customer) {
             const customerGroup = booking.customer as any;
             if (customerGroup.phone) {
                  const found = await req.payload.find({
                      collection: 'customers',
                      where: { phone: { equals: customerGroup.phone } },
                      limit: 1,
                  });
                  if (found.docs.length > 0) {
                      customerId = found.docs[0].id;
                  }
             }
        }
        
        if (booking.service) {
             if (Array.isArray(booking.service)) {
                const bookingServices = booking.service.map((s: any) => typeof s === 'object' ? s.id : s);
                serviceIds = [...serviceIds, ...bookingServices];
            } else {
                // Handle case where it might be single (though schema says hasMany)
                const s = booking.service as any;
                serviceIds.push(typeof s === 'object' ? s.id : s);
            }
        }
      }
    } catch (e) {
      // Ignore if booking not found
    }
  }

  // Filter out undefined/null IDs
  serviceIds = serviceIds.filter(Boolean);

  if (!customerId || serviceIds.length === 0) return data;

  try {
    // 1. Fetch Customer Medical History
    const customer = await req.payload.findByID({
      collection: 'customers',
      id: customerId,
    });

    // @ts-ignore
    const patientConditions = customer.medicalHistory?.contraindications || [];
    if (!patientConditions.length) return data;

    // 2. Iterate over all services
    for (const serviceId of serviceIds) {
        const service = await req.payload.findByID({
            collection: 'services',
            id: serviceId,
        });

        // @ts-ignore
        const serviceContraindications = service.contraindications || [];
        if (!serviceContraindications.length) continue;

        // 3. Intersection Check
        const conditionsArray = Array.isArray(patientConditions) ? patientConditions : [patientConditions];
        const contraindicationsArray = Array.isArray(serviceContraindications) ? serviceContraindications : [serviceContraindications];

        const conflicts = conditionsArray.filter((c: string) => contraindicationsArray.includes(c as any));

        if (conflicts.length > 0) {
            const conflictNames = conflicts.map((c: string) => c.replace('_', ' ').toUpperCase()).join(', ');
            // @ts-ignore
            const serviceName = service.name?.en || service.name?.vi || 'Service';
            
            throw new APIError(
                `⛔ SAFETY ALERT: Service "${serviceName}" is CONTRAINDICATED for this patient due to: ${conflictNames}. Proceeding could be dangerous.`,
                400
            );
        }
    }

  } catch (error) {
    if (error instanceof APIError) throw error;
    console.error('Error checking contraindications:', error);
  }

  return data;
};
