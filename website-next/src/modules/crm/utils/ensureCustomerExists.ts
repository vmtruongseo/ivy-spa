import { Payload } from 'payload';

export const ensureCustomerExists = async (payload: Payload, data: {
  fullName: string;
  phone: string;
  email?: string;
  dob?: string | Date;
  city?: string;
  preferredCommunication?: string;
  user?: string | any;
}) => {
  if (!data.phone) return null;

  try {
    // Check if customer exists by phone
    const existing = await payload.find({
      collection: 'customers',
      where: {
        phone: { equals: data.phone },
      },
      limit: 1,
    });

    if (existing.docs.length > 0) {
      const customer = existing.docs[0];
      // Update user link if missing, and update other fields if provided and missing in customer
      const updates: any = {};
      if (data.user && !customer.user) updates.user = data.user;
      if (data.dob && !customer.dob) updates.dob = data.dob instanceof Date ? data.dob.toISOString() : data.dob;
      if (data.city && !customer.city) updates.city = data.city;
      // @ts-ignore
      if (data.preferredCommunication && !customer.preferredCommunication) updates.preferredCommunication = data.preferredCommunication;
      if (data.email && !customer.email) updates.email = data.email;

      if (Object.keys(updates).length > 0) {
        await payload.update({
          collection: 'customers',
          id: customer.id,
          data: updates,
        });
      }
      return customer;
    }

    // Create new customer
    const newCustomer = await payload.create({
      collection: 'customers',
      data: {
        fullName: data.fullName,
        phone: data.phone,
        email: data.email,
        dob: data.dob instanceof Date ? data.dob.toISOString() : data.dob,
        city: data.city,
        // @ts-ignore
        preferredCommunication: data.preferredCommunication,
        user: data.user,
      },
    });

    return newCustomer;
  } catch (error) {
    console.error('Error ensuring customer exists:', error);
    return null;
  }
};
