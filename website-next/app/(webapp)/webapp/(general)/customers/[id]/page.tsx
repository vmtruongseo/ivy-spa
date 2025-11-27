import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound } from "next/navigation";
import CustomerProfileView from "./CustomerProfileView";

export const metadata = {
  title: 'Customer Profile | IVY Spa',
};

export default async function CustomerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const payload = await getPayloadClient();

  let customer: any = null;
  let crmCustomer: any = null;
  let bookings: any[] = [];
  let orders: any[] = [];
  let consents: any[] = [];
  let treatmentRecords: any[] = [];
  let treatmentCourses: any[] = [];
  let beautyJourneys: any[] = [];
  let reviews: any[] = [];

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
    // Registered User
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
        depth: 2, // Ensure staff relationship is populated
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

    } catch (error) {
      console.error('User not found', error);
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
    />
  );
}
