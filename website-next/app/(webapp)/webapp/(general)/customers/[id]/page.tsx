import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from "next/navigation";
import CustomerProfileView from "./CustomerProfileView";
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export const metadata = {
  title: 'Customer Profile | IVY Spa',
};

export default async function CustomerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const { id } = await params;
  const payload = await getPayloadClient();

  // Fetch user with roles to check permissions
  const currentUser = await payload.findByID({
    collection: 'users',
    id: session.user.id,
    depth: 2,
  });

  if (!checkPermission(currentUser, 'crm:customers:read')) {
    // redirect('/webapp');
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-red-600">Permission Denied</h1>
        <p>You do not have permission to view this customer.</p>
        <p className="mt-4 font-mono text-sm bg-gray-100 p-4 rounded">
          Required: crm:customers:read<br />
          Your Roles: {JSON.stringify(currentUser?.roles, null, 2)}
        </p>
      </div>
    )
  }

  let customer: any = null;
  let crmCustomer: any = null;
  let bookings: any[] = [];
  let orders: any[] = [];
  let consents: any[] = [];
  let treatmentRecords: any[] = [];
  let treatmentCourses: any[] = [];
  let beautyJourneys: any[] = [];
  let reviews: any[] = [];
  let chatSessions: any[] = [];

  // Fetch FinanceSettings for currency
  const financeSettings = await payload.findGlobal({ slug: 'finance-settings' }) as any;
  const currency = financeSettings?.currency?.code || 'CAD';

  // Check if it's a guest (starts with 'guest-') or a registered user
  if (id.startsWith('guest-')) {
    const phone = id.replace('guest-', '');
    // Find bookings for this phone
    const bookingRes = await payload.find({
      collection: 'bookings',
      where: { 'customer.phone': { equals: phone } },
      sort: '-startTime',
      limit: 100,
      depth: 2, // Ensure staff relationship is populated
    });
    bookings = bookingRes.docs;

    if (bookings.length > 0) {
      const firstBooking = bookings[0];
      customer = {
        id: id,
        name: firstBooking.customer.name,
        phone: firstBooking.customer.phone,
        email: firstBooking.customer.email,
        dob: firstBooking.customer.dob,
        city: firstBooking.customer.city,
        type: 'Guest',
        createdAt: bookings[bookings.length - 1].createdAt, // First booking date
      };
    }

    // Try to find CRM record by phone
    const crmRes = await payload.find({
      collection: 'customers',
      where: { phone: { equals: phone } },
      limit: 1,
    });
    if (crmRes.docs.length > 0) {
      crmCustomer = crmRes.docs[0];
      // Fetch reviews for guest if CRM record exists
      const reviewRes = await payload.find({
        collection: 'reviews',
        where: { customer: { equals: crmCustomer.id } },
        limit: 100,
      });
      reviews = reviewRes.docs;
    }

  } else {
    // Try to find by CRM ID first (since List page sends CRM ID)
    try {
      crmCustomer = await payload.findByID({
        collection: 'customers',
        id: id,
      });

      if (crmCustomer) {
        // Construct customer object from CRM data
        customer = {
          id: crmCustomer.id,
          name: crmCustomer.fullName,
          phone: crmCustomer.phone,
          email: crmCustomer.email,
          type: crmCustomer.type || 'Member',
          createdAt: crmCustomer.createdAt,
          ...crmCustomer
        };

        // If linked to a User, fetch User data
        if (crmCustomer.user) {
          try {
            const userId = typeof crmCustomer.user === 'string' ? crmCustomer.user : crmCustomer.user.id;
            const user = await payload.findByID({
              collection: 'users',
              id: userId,
            });
            customer.user = user;
            // Merge user data if missing in CRM
            if (!customer.email) customer.email = user.email;
          } catch (e) {
            console.warn('Linked user not found', e);
          }
        }

        // Fetch bookings for this CRM customer
        // Bookings might be linked via User ID or Phone
        const bookingConditions: any[] = [];
        if (customer.phone) bookingConditions.push({ 'customer.phone': { equals: customer.phone } });
        if (customer.user?.id) bookingConditions.push({ 'customer.user': { equals: customer.user.id } });

        if (bookingConditions.length > 0) {
          const bookingRes = await payload.find({
            collection: 'bookings',
            where: { or: bookingConditions },
            sort: '-startTime',
            limit: 100,
            depth: 2,
          });
          bookings = bookingRes.docs;
        }

        // Fetch reviews
        const reviewRes = await payload.find({
          collection: 'reviews',
          where: { customer: { equals: crmCustomer.id } },
          limit: 100,
        });
        reviews = reviewRes.docs;
      }
    } catch (error) {
      // Not a CRM ID, try as User ID (Legacy/Fallback)
      try {
        customer = await payload.findByID({
          collection: 'users',
          id: id,
        });
        customer.type = 'Member';

        // Fetch bookings
        const bookingRes = await payload.find({
          collection: 'bookings',
          where: { 'customer.user': { equals: id } },
          sort: '-startTime',
          limit: 100,
          depth: 2,
        });
        bookings = bookingRes.docs;

        // Try to find CRM record by User ID
        const crmRes = await payload.find({
          collection: 'customers',
          where: { user: { equals: id } },
          limit: 1,
        });
        if (crmRes.docs.length > 0) {
          crmCustomer = crmRes.docs[0];
          // Fetch reviews
          const reviewRes = await payload.find({
            collection: 'reviews',
            where: { customer: { equals: crmCustomer.id } },
            limit: 100,
          });
          reviews = reviewRes.docs;
        }
      } catch (userError) {
        console.error('User/Customer not found', userError);
      }
    }
  }

  if (!customer) {
    notFound();
  }

  // Fetch Treatment Records if CRM customer exists
  if (crmCustomer) {
    const trRes = await payload.find({
      collection: 'treatment-records',
      where: { customer: { equals: crmCustomer.id } },
      sort: '-createdAt',
    });
    treatmentRecords = trRes.docs;

    // Fetch Treatment Courses
    const tcRes = await payload.find({
      collection: 'treatment-courses',
      where: { customer: { equals: crmCustomer.id } },
      sort: '-createdAt',
    });
    treatmentCourses = tcRes.docs;

    // Fetch Beauty Journeys
    const bjRes = await payload.find({
      collection: 'beauty-journeys',
      where: { customer: { equals: crmCustomer.id } },
      sort: '-createdAt',
    });
    beautyJourneys = bjRes.docs;
  }

  // Fetch Orders (by phone or user ID)
  if (customer.phone) {
    const orderRes = await payload.find({
      collection: 'orders',
      where: {
        or: [
          { 'customerInfo.phone': { equals: customer.phone } },
          ...(customer.id && !id.startsWith('guest-') ? [{ 'customerInfo.user': { equals: customer.id } }] : [])
        ]
      },
      sort: '-createdAt',
      limit: 50,
    });
    orders = orderRes.docs;
  }

  // Fetch Signed Consents
  // Assuming we can link consents via booking ID or customer ID
  // For now, let's just list consents linked to the bookings we found
  const bookingIds = bookings.map(b => b.id);
  if (bookingIds.length > 0) {
    // This query might need adjustment based on SignedConsents schema
    // Currently SignedConsents are linked to Booking
    /* 
    const consentRes = await payload.find({
        collection: 'signed-consents',
        where: { booking: { in: bookingIds } },
    });
    consents = consentRes.docs;
    */
  }

  // Fetch Chat Sessions
  if (crmCustomer) {
    try {
      const chatRes = await payload.find({
        collection: 'chat-sessions',
        where: { customer: { equals: crmCustomer.id } },
        sort: '-updatedAt',
        limit: 20,
      });
      chatSessions = chatRes.docs;
    } catch (e) {
      console.warn('Failed to fetch chat sessions', e);
    }
  } else if (customer.phone) {
    // Try to find by externalId (phone) if no CRM record
    try {
      const chatRes = await payload.find({
        collection: 'chat-sessions',
        where: { externalId: { equals: customer.phone } },
        sort: '-updatedAt',
        limit: 20,
      });
      chatSessions = chatRes.docs;
    } catch (e) {
      console.warn('Failed to fetch chat sessions by phone', e);
    }
  }

  return (
    <CustomerProfileView
      id={id}
      customer={customer}
      crmCustomer={crmCustomer}
      bookings={bookings}
      orders={orders}
      treatmentRecords={treatmentRecords}
      treatmentCourses={treatmentCourses}
      beautyJourneys={beautyJourneys}
      reviews={reviews}
      consents={consents}
      chatSessions={chatSessions}
      currency={currency}
    />
  );
}
