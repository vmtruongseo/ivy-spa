import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import Image from "next/image";
import { 
  User, Phone, Mail, Calendar, Clock, FileText, ShoppingBag, 
  ChevronLeft, Star, AlertCircle, Stethoscope, Activity, MessageCircle, PhoneCall, Send,
  Sparkles, Image as ImageIcon, CheckCircle2, Circle
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { BookingActions } from "./BookingActions";
import { OrderActions } from "./OrderActions";
import { CourseActions } from "./CourseActions";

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

  // Calculate Stats
  const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);
  const completedBookings = bookings.filter(b => b.status === 'completed').length;
  const noShows = bookings.filter(b => b.status === 'no-show').length;

  // Determine Badges
  const isNew = (new Date().getTime() - new Date(customer.createdAt).getTime()) < 30 * 24 * 60 * 60 * 1000;
  const isVIP = totalSpent > 10000000; // > 10M VND
  const isLoyal = completedBookings > 5;

  return (
    <div className="h-full p-6 flex flex-col bg-ivy-body-bg overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/customers">
            <Button variant="outline" size="icon" className="rounded-full border-gray-200 hover:bg-gray-50 hover:text-ivy-primary">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-ivy-ink font-playfair mb-1">
              {typeof customer.name === 'string' ? customer.name : (customer.name?.vi || customer.name?.en || 'Customer')}
            </h1>
            <div className="flex items-center gap-3 text-sm text-gray-500 font-futura">
              <Badge className={`${customer.type === 'Member' ? 'bg-ivy-primary' : 'bg-gray-500'} hover:opacity-90 text-white px-3 py-0.5`}>
                {customer.type}
              </Badge>
              {isNew && <Badge className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-0.5">New</Badge>}
              {isVIP && <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-0.5 flex items-center gap-1"><Star className="w-3 h-3 fill-current" /> VIP</Badge>}
              {isLoyal && <Badge className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-0.5">Loyal</Badge>}
              <span className="text-gray-300">•</span>
              <span>Joined {format(new Date(customer.createdAt), 'MMMM yyyy')}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
            {/* Quick Actions */}
            {customer.phone && (
                <>
                    <a href={`tel:${customer.phone}`}>
                        <Button variant="outline" size="icon" className="rounded-full border-ivy-primary text-ivy-primary hover:bg-ivy-primary/5" title="Call">
                            <PhoneCall className="w-4 h-4" />
                        </Button>
                    </a>
                    <a href={`https://zalo.me/${customer.phone}`} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="icon" className="rounded-full border-blue-500 text-blue-500 hover:bg-blue-50" title="Zalo">
                            <MessageCircle className="w-4 h-4" />
                        </Button>
                    </a>
                </>
            )}
            {customer.email && (
                <a href={`mailto:${customer.email}`}>
                    <Button variant="outline" size="icon" className="rounded-full border-gray-400 text-gray-600 hover:bg-gray-50" title="Email">
                        <Mail className="w-4 h-4" />
                    </Button>
                </a>
            )}
            <div className="w-px h-8 bg-gray-200 mx-2"></div>
            <Button variant="outline" className="border-ivy-primary text-ivy-primary hover:bg-ivy-primary/5">
                Check In
            </Button>
            <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white shadow-lg shadow-ivy-primary/20">
                New Booking
            </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Profile & Stats */}
        <div className="space-y-8">
          <Card className="border-none shadow-sm bg-white overflow-hidden">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
              <CardTitle className="text-lg font-playfair text-ivy-ink">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary group-hover:bg-ivy-primary group-hover:text-white transition-colors duration-300">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">Phone Number</p>
                  <p className="font-medium text-ivy-ink font-montserrat text-lg">{customer.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary group-hover:bg-ivy-primary group-hover:text-white transition-colors duration-300">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">Email Address</p>
                  <p className="font-medium text-ivy-ink font-futura">{customer.email || 'N/A'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white overflow-hidden">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
              <CardTitle className="text-lg font-playfair text-ivy-ink">Overview Stats</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 pt-6">
              <div className="p-4 bg-ivy-body-bg rounded-xl border border-gray-100 hover:border-ivy-primary/30 transition-colors">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Total Spent</p>
                <p className="text-xl font-bold text-ivy-ink font-montserrat">{formatCurrency(totalSpent)}</p>
              </div>
              <div className="p-4 bg-ivy-body-bg rounded-xl border border-gray-100 hover:border-ivy-primary/30 transition-colors">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Visits</p>
                <p className="text-xl font-bold text-ivy-ink font-montserrat">{completedBookings}</p>
              </div>
              <div className="p-4 bg-ivy-body-bg rounded-xl border border-gray-100 hover:border-ivy-primary/30 transition-colors">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">No Shows</p>
                <p className="text-xl font-bold text-red-500 font-montserrat">{noShows}</p>
              </div>
              <div className="p-4 bg-ivy-body-bg rounded-xl border border-gray-100 hover:border-ivy-primary/30 transition-colors">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Last Visit</p>
                <p className="text-lg font-bold text-ivy-ink font-montserrat">
                  {bookings.length > 0 ? format(new Date(bookings[0].startTime), 'dd/MM/yy') : 'N/A'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: History Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="bookings" className="w-full">
            <TabsList className="w-full justify-start border-b border-gray-200 rounded-none h-auto p-0 bg-transparent mb-6">
              <TabsTrigger 
                value="bookings" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80"
              >
                Booking History
              </TabsTrigger>
              <TabsTrigger 
                value="orders" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80"
              >
                Order History
              </TabsTrigger>
              <TabsTrigger 
                value="medical" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80"
              >
                Medical Profile
              </TabsTrigger>
              <TabsTrigger 
                value="courses" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80"
              >
                Treatment Plans
              </TabsTrigger>
              <TabsTrigger 
                value="gallery" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80"
              >
                Gallery
              </TabsTrigger>
              <TabsTrigger 
                value="consents" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80"
              >
                Signed Forms
              </TabsTrigger>
            </TabsList>

            <TabsContent value="bookings" className="animate-in fade-in-50 duration-300">
              <Card className="border-none shadow-sm bg-white">
                <CardContent className="p-0">
                  {bookings.length === 0 ? (
                    <div className="p-12 text-center text-gray-400 font-futura">No booking history found.</div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {bookings.map((booking) => {
                        // Find review for this booking's services
                        const bookingServiceIds = Array.isArray(booking.service) 
                            ? booking.service.map((s: any) => s.id) 
                            : [booking.service?.id];
                        
                        const review = reviews.find(r => 
                            r.service && bookingServiceIds.includes(typeof r.service === 'string' ? r.service : r.service.id)
                            // Add date check if needed, e.g. review date > booking date
                        );

                        return (
                        <div key={booking.id} className="p-6 hover:bg-gray-50/50 transition-colors flex items-center justify-between group">
                          <div className="flex items-start gap-5">
                            <div className="w-14 h-14 rounded-xl bg-ivy-primary/5 flex flex-col items-center justify-center text-ivy-primary border border-ivy-primary/10 group-hover:border-ivy-primary/30 transition-colors">
                              <span className="text-xs font-medium uppercase">{format(new Date(booking.startTime), 'MMM')}</span>
                              <span className="text-xl font-bold font-playfair">{format(new Date(booking.startTime), 'dd')}</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-ivy-ink text-lg font-playfair mb-1">
                                    {Array.isArray(booking.service) 
                                        ? booking.service.map((s: any) => s.name?.vi || s.name?.en || s.name).join(', ') 
                                        : (booking.service?.name?.vi || booking.service?.name?.en || 'Service')}
                                </p>
                                {review && (
                                    <div className="flex items-center gap-0.5 bg-yellow-50 px-2 py-0.5 rounded-full border border-yellow-100">
                                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                        <span className="text-xs font-bold text-yellow-700">{review.rating}</span>
                                    </div>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-sm text-gray-500 font-futura">
                                <div className="flex items-center gap-1.5">
                                    <Clock className="w-4 h-4 text-ivy-primary/60" />
                                    <span>{format(new Date(booking.startTime), 'HH:mm')}</span>
                                </div>
                                <span className="text-gray-300">•</span>
                                <div className="flex items-center gap-1.5">
                                    <ShoppingBag className="w-4 h-4 text-ivy-primary/60" />
                                    <span>{booking.location?.name || 'Location'}</span>
                                </div>
                                {booking.staff && (
                                  <>
                                    <span className="text-gray-300">•</span>
                                    <div className="flex items-center gap-1.5">
                                        <User className="w-4 h-4 text-ivy-primary/60" />
                                        <span>{booking.staff.name || 'Staff'}</span>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <Badge variant="outline" className={`
                                px-3 py-1 font-medium border-0
                                ${booking.status === 'completed' ? 'bg-green-50 text-green-700' :
                                booking.status === 'cancelled' ? 'bg-red-50 text-red-700' :
                                'bg-blue-50 text-blue-700'}
                            `}>
                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </Badge>
                            <BookingActions 
                                bookingId={booking.id} 
                                status={booking.status} 
                                customerName={customer.name}
                            />
                          </div>
                        </div>
                      )})}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="orders" className="animate-in fade-in-50 duration-300">
              <Card className="border-none shadow-sm bg-white">
                <CardContent className="p-0">
                  {orders.length === 0 ? (
                    <div className="p-12 text-center text-gray-400 font-futura">No order history found.</div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {orders.map((order) => (
                        <div key={order.id} className="p-6 hover:bg-gray-50/50 transition-colors flex items-center justify-between">
                          <div>
                            <p className="font-medium text-ivy-ink font-montserrat mb-1">Order #{order.id.slice(-6).toUpperCase()}</p>
                            <p className="text-sm text-gray-500 font-futura">{format(new Date(order.createdAt), 'dd MMMM yyyy, HH:mm')}</p>
                          </div>
                          <div className="text-right flex items-center gap-4">
                            <div>
                                <p className="font-bold text-ivy-ink font-montserrat text-lg">{formatCurrency(order.total)}</p>
                                <Badge variant="outline" className="mt-1 border-gray-200 text-gray-600">{order.status}</Badge>
                            </div>
                            <OrderActions orderId={order.id} status={order.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="medical" className="animate-in fade-in-50 duration-300">
              {!crmCustomer ? (
                <div className="p-12 text-center bg-white rounded-xl border border-dashed border-gray-200">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="w-8 h-8 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-playfair font-bold text-gray-900 mb-2">No Medical Profile</h3>
                    <p className="text-gray-500 mb-6 max-w-md mx-auto">This customer does not have a medical profile yet. Create one to track allergies, skin type, and treatment history.</p>
                    <Link href={`/dashboard/customers/${id}/medical/new`}>
                        <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">Create Medical Profile</Button>
                    </Link>
                </div>
              ) : (
                <div className="space-y-8">
                    {/* Medical Alerts */}
                    <Card className="border-l-4 border-l-red-500 shadow-sm bg-white overflow-hidden">
                        <CardHeader className="bg-red-50/30 pb-4">
                            <CardTitle className="text-red-700 flex items-center gap-2 font-playfair">
                                <AlertCircle className="w-5 h-5" />
                                Medical Alerts
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <h4 className="font-bold text-gray-900 mb-3 font-montserrat text-sm uppercase tracking-wide">Allergies</h4>
                                    {crmCustomer.medicalHistory?.allergies ? (
                                        <div className="bg-red-50 border border-red-100 rounded-lg p-4">
                                            <p className="text-red-700 font-medium">{crmCustomer.medicalHistory.allergies}</p>
                                        </div>
                                    ) : (
                                        <p className="text-gray-400 italic flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                                            No known allergies
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900 mb-3 font-montserrat text-sm uppercase tracking-wide">Contraindications</h4>
                                    {crmCustomer.medicalHistory?.contraindications && crmCustomer.medicalHistory.contraindications.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {crmCustomer.medicalHistory.contraindications.map((c: string) => (
                                                <Badge key={c} variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-200 border-red-200 px-3 py-1">
                                                    {c.replace('_', ' ')}
                                                </Badge>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-gray-400 italic flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                                            None reported
                                        </p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Medical Details */}
                    <Card className="border-none shadow-sm bg-white">
                        <CardHeader className="border-b border-gray-100 pb-4">
                            <CardTitle className="flex items-center gap-2 font-playfair text-ivy-ink">
                                <Activity className="w-5 h-5 text-ivy-primary" />
                                Medical Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <h4 className="text-xs text-gray-400 uppercase tracking-wider font-bold font-montserrat">Fitzpatrick Skin Type</h4>
                                    <p className="text-lg text-ivy-ink font-playfair">{crmCustomer.medicalHistory?.skinType || 'Not assessed'}</p>
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-xs text-gray-400 uppercase tracking-wider font-bold font-montserrat">Current Medications</h4>
                                    <p className="text-gray-700 font-futura">{crmCustomer.medicalHistory?.medications || 'None reported'}</p>
                                </div>
                                <div className="md:col-span-2 space-y-1">
                                    <h4 className="text-xs text-gray-400 uppercase tracking-wider font-bold font-montserrat">Chronic Conditions</h4>
                                    <p className="text-gray-700 font-futura">{crmCustomer.medicalHistory?.conditions || 'None reported'}</p>
                                </div>
                                <div className="md:col-span-2 space-y-1">
                                    <h4 className="text-xs text-gray-400 uppercase tracking-wider font-bold font-montserrat">Additional Notes</h4>
                                    <p className="text-gray-700 font-futura bg-gray-50 p-4 rounded-lg border border-gray-100">
                                        {crmCustomer.medicalHistory?.notes || 'No additional notes.'}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Treatment Records */}
                    <Card className="border-none shadow-sm bg-white">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-gray-100 pb-4">
                            <CardTitle className="flex items-center gap-2 font-playfair text-ivy-ink">
                                <Stethoscope className="w-5 h-5 text-ivy-primary" />
                                Treatment Records
                            </CardTitle>
                            <Button size="sm" className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">Add Record</Button>
                        </CardHeader>
                        <CardContent className="p-0">
                            {treatmentRecords.length === 0 ? (
                                <div className="p-12 text-center text-gray-400 font-futura">No treatment records found.</div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {treatmentRecords.map((record) => (
                                        <div key={record.id} className="p-6 hover:bg-gray-50/50 transition-colors group">
                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <p className="font-bold text-ivy-ink font-playfair text-lg">
                                                        {format(new Date(record.createdAt), 'dd MMMM yyyy')}
                                                    </p>
                                                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                                        <User className="w-3 h-3" />
                                                        <span>Therapist: {record.staff?.name || 'Unknown'}</span>
                                                    </div>
                                                </div>
                                                <Button variant="ghost" size="sm" className="text-ivy-primary hover:text-ivy-primary hover:bg-ivy-primary/5">View Details</Button>
                                            </div>
                                            <div className="text-sm text-gray-600 line-clamp-2 font-futura bg-gray-50 p-3 rounded-md border border-gray-100 group-hover:border-ivy-primary/20 transition-colors">
                                                Clinical notes available in details view.
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
              )}
            </TabsContent>

            <TabsContent value="courses" className="animate-in fade-in-50 duration-300">
              {!crmCustomer ? (
                <div className="p-12 text-center bg-white rounded-xl border border-dashed border-gray-200">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Sparkles className="w-8 h-8 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-playfair font-bold text-gray-900 mb-2">No Treatment Plans</h3>
                    <p className="text-gray-500 mb-6 max-w-md mx-auto">This customer has no active treatment courses.</p>
                    <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">Create New Plan</Button>
                </div>
              ) : (
                <div className="space-y-6">
                  {treatmentCourses.length === 0 ? (
                    <div className="p-12 text-center bg-white rounded-xl border border-dashed border-gray-200">
                        <p className="text-gray-500">No treatment courses found.</p>
                    </div>
                  ) : (
                    treatmentCourses.map((course) => (
                      <Card key={course.id} className="border-none shadow-sm bg-white overflow-hidden">
                        <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-lg font-playfair text-ivy-ink mb-1">
                                {course.title || course.service?.name?.vi || course.service?.name?.en || 'Treatment Course'}
                              </CardTitle>
                              <div className="flex items-center gap-2 text-sm text-gray-500 font-futura">
                                <Badge variant="outline" className={`
                                  ${course.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : 
                                    course.status === 'completed' ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                                    'bg-gray-50 text-gray-600 border-gray-200'}
                                `}>
                                  {course.status?.toUpperCase()}
                                </Badge>
                                <span>•</span>
                                <span>Started {format(new Date(course.startDate), 'dd MMM yyyy')}</span>
                              </div>
                            </div>
                            <div className="text-right flex items-center gap-4">
                              <div>
                                <p className="text-2xl font-bold text-ivy-primary font-montserrat">
                                    {course.completedSessions} <span className="text-sm text-gray-400 font-normal">/ {course.totalSessions}</span>
                                </p>
                                <p className="text-xs text-gray-400 uppercase tracking-wider">Sessions</p>
                              </div>
                              <CourseActions courseId={course.id} status={course.status} />
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                          {/* Progress Bar */}
                          <div className="w-full bg-gray-100 rounded-full h-2.5 mb-6">
                            <div 
                              className="bg-ivy-primary h-2.5 rounded-full transition-all duration-500" 
                              style={{ width: `${(course.completedSessions / course.totalSessions) * 100}%` }}
                            ></div>
                          </div>

                          {/* Schedule Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {course.schedule?.map((session: any, index: number) => (
                              <div key={index} className={`
                                p-3 rounded-lg border flex items-center gap-3
                                ${session.status === 'completed' ? 'bg-green-50 border-green-100' : 
                                  session.status === 'cancelled' ? 'bg-red-50 border-red-100' : 
                                  'bg-white border-gray-100'}
                              `}>
                                {session.status === 'completed' ? (
                                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                                ) : (
                                  <Circle className="w-5 h-5 text-gray-300" />
                                )}
                                <div>
                                  <p className="text-sm font-bold text-gray-900 font-montserrat">Session {index + 1}</p>
                                  <p className="text-xs text-gray-500 font-futura">
                                    {session.date ? format(new Date(session.date), 'dd MMM') : 'TBD'}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="gallery" className="animate-in fade-in-50 duration-300">
              {!crmCustomer ? (
                <div className="p-12 text-center bg-white rounded-xl border border-dashed border-gray-200">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ImageIcon className="w-8 h-8 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-playfair font-bold text-gray-900 mb-2">No Gallery Images</h3>
                    <p className="text-gray-500 mb-6 max-w-md mx-auto">Start a Beauty Journey to track before & after progress.</p>
                    <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">Start Beauty Journey</Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {beautyJourneys.length === 0 ? (
                    <div className="col-span-full p-12 text-center bg-white rounded-xl border border-dashed border-gray-200">
                        <p className="text-gray-500">No beauty journeys found.</p>
                    </div>
                  ) : (
                    beautyJourneys.map((journey) => (
                      <Card key={journey.id} className="border-none shadow-sm bg-white overflow-hidden group hover:shadow-md transition-shadow">
                        <div className="aspect-video bg-gray-100 relative overflow-hidden">
                          {journey.afterImage?.url || journey.beforeImage?.url ? (
                            <Image 
                              src={journey.afterImage?.url || journey.beforeImage?.url} 
                              alt={journey.title || 'Journey Image'}
                              fill
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                              <ImageIcon className="w-12 h-12 opacity-20" />
                            </div>
                          )}
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                            <p className="text-white font-playfair font-bold text-lg">{typeof journey.title === 'string' ? journey.title : (journey.title?.vi || journey.title?.en)}</p>
                            <p className="text-white/80 text-xs font-futura">{format(new Date(journey.createdAt), 'dd MMMM yyyy')}</p>
                          </div>
                        </div>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-center">
                            <Badge variant="outline" className="border-gray-200 text-gray-600">{journey.status}</Badge>
                            <Button variant="ghost" size="sm" className="text-ivy-primary hover:text-ivy-primary hover:bg-ivy-primary/5">View Gallery</Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="consents" className="animate-in fade-in-50 duration-300">
                <div className="p-12 text-center bg-white rounded-xl border border-dashed border-gray-200">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FileText className="w-8 h-8 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-playfair font-bold text-gray-900 mb-2">Signed Forms</h3>
                    <p className="text-gray-500 mb-6 max-w-md mx-auto">View all consent forms signed by this customer.</p>
                    <Button variant="outline" className="border-ivy-primary text-ivy-primary hover:bg-ivy-primary/5">Request New Consent</Button>
                </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
