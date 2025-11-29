import { Payload } from 'payload';

export const ensureCustomerExists = async (payload: Payload, data: {
  fullName: string;
  phone: string;
  email?: string;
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
      // Update user link if missing
      if (data.user && !customer.user) {
        await payload.update({
          collection: 'customers',
          id: customer.id,
          data: { user: data.user },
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
        user: data.user,
      },
    });

    return newCustomer;
  } catch (error) {
    console.error('Error ensuring customer exists:', error);
    return null;
  }
};
