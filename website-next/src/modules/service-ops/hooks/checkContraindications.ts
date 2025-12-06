import { CollectionBeforeChangeHook } from 'payload';
import { APIError } from 'payload';

export const checkContraindications: CollectionBeforeChangeHook = async ({
  data,
  req,
  operation,
}) => {
  // Only run on create or update
  if (operation !== 'create' && operation !== 'update') return data;

  // We need both customer and service to perform the check
  // In Bookings: data.customer, data.service
  // In TreatmentRecords: data.customer (optional), data.booking (which has service)

  let customerId = typeof data.customer === 'object' ? data.customer?.id : data.customer;
  let serviceId = typeof data.service === 'object' ? data.service?.id : data.service;

  // If TreatmentRecord, we might need to fetch booking to get service
  if (!serviceId && data.booking) {
    const bookingId = typeof data.booking === 'object' ? data.booking.id : data.booking;
    try {
      const booking = await req.payload.findByID({
        collection: 'bookings',
        id: bookingId,
      });
      if (booking) {
        serviceId = typeof booking.service === 'object' ? booking.service?.id : booking.service;
        if (!customerId) {
            customerId = typeof booking.customer === 'object' ? booking.customer?.id : booking.customer;
        }
      }
    } catch (e) {
      // Ignore if booking not found
    }
  }

  if (!customerId || !serviceId) return data;

  try {
    // 1. Fetch Customer Medical History
    const customer = await req.payload.findByID({
      collection: 'customers',
      id: customerId,
    });

    // 2. Fetch Service Contraindications
    const service = await req.payload.findByID({
      collection: 'services',
      id: serviceId,
    });

    // @ts-ignore
    const patientConditions = customer.medicalHistory?.contraindications || [];
    // @ts-ignore
    const serviceContraindications = service.contraindications || [];

    if (!patientConditions.length || !serviceContraindications.length) return data;

    // 3. Intersection Check
    // Ensure both are arrays
    const conditionsArray = Array.isArray(patientConditions) ? patientConditions : [patientConditions];
    const contraindicationsArray = Array.isArray(serviceContraindications) ? serviceContraindications : [serviceContraindications];

    const conflicts = conditionsArray.filter((c: string) => contraindicationsArray.includes(c));

    if (conflicts.length > 0) {
      const conflictNames = conflicts.map((c: string) => c.replace('_', ' ').toUpperCase()).join(', ');
      throw new APIError(
        `⛔ SAFETY ALERT: This service is CONTRAINDICATED for this patient due to: ${conflictNames}. Proceeding could be dangerous.`,
        400
      );
    }

  } catch (error) {
    if (error instanceof APIError) throw error;
    console.error('Error checking contraindications:', error);
  }

  return data;
};
