import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { TrackingService } from '@/modules/marketing/actions/tracking';
import { Booking } from '@/payload-types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { service, startTime, customer, location, notes, source, affiliateCode, utm, packageId, redemptionMode, preferredCommunication } = body;

    if (!service || !startTime || !customer || !location) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const payload = await getPayloadClient();

    // 0. Check Location Type & Settings for Online Booking
    let meetingPlatform = undefined;
    let meetingLink: string | null = null;

    try {
      const locationDoc = await payload.findByID({
        collection: 'locations',
        id: location,
      });

      if (locationDoc && locationDoc.type === 'virtual') {
        const integrationSettings = await payload.findGlobal({
          slug: 'integration-settings',
        });

        // @ts-ignore
        meetingPlatform = integrationSettings.consultationDefaultPlatform || integrationSettings.defaultMeetingPlatform || 'google-meet';

        // Set generic links (Real links would be generated via API integrations)
        if (meetingPlatform === 'google-meet') meetingLink = 'https://meet.google.com/';
        if (meetingPlatform === 'zoom') meetingLink = 'https://zoom.us/join';
        if (meetingPlatform === 'zalo') meetingLink = 'https://zalo.me/';
        if (meetingPlatform === 'jitsi') meetingLink = `https://meet.jit.si/IVY-Booking-${Date.now()}`;
      }
    } catch (e) {
      console.warn('Error checking location type:', e);
    }

    // 1. Get Service Duration to calculate endTime
    // Service can be a single ID or an array of IDs
    const serviceIds = Array.isArray(service) ? service : [service];
    let totalDuration = 0;

    for (const serviceId of serviceIds) {
      try {
        const serviceDoc = await payload.findByID({
          collection: 'services',
          id: serviceId,
        });
        if (serviceDoc) {
          totalDuration += serviceDoc.duration || 60;
        }
      } catch (e) {
        console.warn(`Service ${serviceId} not found`);
      }
    }

    if (totalDuration === 0) totalDuration = 60; // Default fallback

    const start = new Date(startTime);
    const end = new Date(start.getTime() + totalDuration * 60000);

    // 2. Create Booking
    const booking = await payload.create({
      collection: 'bookings',
      data: {
        service: serviceIds, // Pass array
        location,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        customer,
        clientNote: notes, // Map 'notes' from request to 'clientNote' in DB
        preferredCommunication: preferredCommunication || undefined, // Avoid empty string error
        source: source || 'customer',
        affiliateCode,
        utm,
        status: 'pending',
        meetingPlatform,
        meetingLink,
        redemptionMode: !!redemptionMode,
        package: packageId,
      } as any,
    });

    // Track Schedule (Async)
    TrackingService.trackSchedule(booking as unknown as Booking, {
      ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
      userAgent: req.headers.get('user-agent') || undefined,
      url: req.url
    }).catch(err => console.error('Tracking Error:', err));

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const userRoles = session?.user?.roles || [];
    const userEmail = session?.user?.email;

    const { searchParams } = new URL(req.url);
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    const status = searchParams.get('status');
    const location = searchParams.get('location');
    const search = searchParams.get('search');

    const payload = await getPayloadClient();

    const query: any = {};

    // RBAC: Enforce Location Restriction
    // If user is not admin/super-admin, restrict to their assigned location
    const canViewAllLocations = userRoles.some((r: string) => ['admin', 'super-admin', 'super-manager'].includes(r));
    if (!canViewAllLocations && session?.user?.location) {
      const userLocationId = typeof session.user.location === 'string' ? session.user.location : session.user.location?.id;
      if (userLocationId) {
        // If client requests a different location, return empty or error?
        // Better to force the query to the user's location
        query.location = { equals: userLocationId };
      }
    } else if (location && location !== 'all') {
      query.location = { equals: location };
    }

    // RBAC: Enforce Staff Restriction (Optional - depending on business rule)
    // If a staff member should only see their own bookings?
    // Usually staff can see the whole calendar for their branch, but let's add logic just in case
    // const canViewAllStaff = userRoles.some((r: string) => ['admin', 'super-admin', 'branch-manager', 'receptionist'].includes(r));
    // if (!canViewAllStaff && userEmail) {
    //    query['staff.email'] = { equals: userEmail };
    // }

    if (search) {
      query.or = [
        { 'customer.phone': { contains: search } },
        { 'customer.name': { contains: search } },
        // { id: { equals: search } } // ID search might need validation or specific handling
      ];
      // If search looks like an ID (e.g. 24 chars hex), try to match ID
      if (/^[0-9a-fA-F]{24}$/.test(search)) {
        query.or.push({ id: { equals: search } });
      }
    } else {
      // Only apply date filter if not searching (or apply both?)
      // Usually check-in search is global (any date), but maybe we want recent?
      // Let's keep date filter optional if search is present, but mandatory if not?
      // The original code required start/end for date filtering.
      if (start && end) {
        query.startTime = {
          greater_than_equal: new Date(start),
          less_than_equal: new Date(end),
        };
      }
    }

    if (status) {
      const statuses = status.split(',');
      if (statuses.length > 1) {
        query.status = { in: statuses };
      } else {
        query.status = { equals: statuses[0] };
      }
    }

    const bookings = await payload.find({
      collection: 'bookings',
      where: query,
      depth: 2, // Populate service and customer
      limit: 100,
      sort: 'startTime',
    });

    return NextResponse.json(bookings.docs);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
