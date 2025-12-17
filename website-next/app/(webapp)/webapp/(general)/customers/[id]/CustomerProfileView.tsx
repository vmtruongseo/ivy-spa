"use client";

import React, { useState, useMemo } from 'react';
import { format } from "date-fns";
import Image from "next/image";
import { 
  User, Phone, Mail, Calendar, Clock, FileText, ShoppingBag, 
  ChevronLeft, Star, AlertCircle, Stethoscope, Activity, MessageCircle, PhoneCall, Send,
  Sparkles, Image as ImageIcon, CheckCircle2, Circle, Heart, Search, MapPin, Globe, Share2
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { BookingActions } from "./BookingActions";
import { OrderActions } from "./OrderActions";
import { CourseActions } from "./CourseActions";
import { RedeemSessionModal } from "./RedeemSessionModal";
import CustomerEditDialog from "./_components/customer-edit-dialog";
import InlineFieldEdit from "./_components/InlineFieldEdit";

interface CustomerProfileViewProps {
  id: string;
  customer: any;
  crmCustomer: any;
  bookings: any[];
  orders: any[];
  consents: any[];
  treatmentRecords: any[];
  treatmentCourses: any[];
  beautyJourneys: any[];
  reviews: any[];
  chatSessions?: any[];
}

export default function CustomerProfileView({
  id,
  customer,
  crmCustomer,
  bookings,
  orders,
  consents,
  treatmentRecords,
  treatmentCourses,
  beautyJourneys,
  reviews,
  chatSessions = []
}: CustomerProfileViewProps) {
  const [searchTerm, setSearchTerm] = useState("");

  // Calculate Stats
  const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);
  const completedBookings = bookings.filter(b => b.status === 'completed').length;
  const noShows = bookings.filter(b => b.status === 'no-show').length;

  // Determine Badges
  const isNew = (new Date().getTime() - new Date(customer.createdAt).getTime()) < 30 * 24 * 60 * 60 * 1000;
  const isVIP = totalSpent > 10000000; // > 10M VND
  const isLoyal = completedBookings > 5;

  // Filter Data
  const filteredBookings = useMemo(() => {
    if (!searchTerm) return bookings;
    const lowerTerm = searchTerm.toLowerCase();
    return bookings.filter(b => {
      const serviceName = Array.isArray(b.service) 
        ? b.service.map((s: any) => s.name?.vi || s.name?.en || s.name).join(' ') 
        : (b.service?.name?.vi || b.service?.name?.en || 'Service');
      return (
        serviceName.toLowerCase().includes(lowerTerm) ||
        b.status.toLowerCase().includes(lowerTerm) ||
        b.staff?.name?.toLowerCase().includes(lowerTerm) ||
        b.location?.name?.toLowerCase().includes(lowerTerm)
      );
    });
  }, [bookings, searchTerm]);

  const filteredOrders = useMemo(() => {
    if (!searchTerm) return orders;
    const lowerTerm = searchTerm.toLowerCase();
    return orders.filter(o => 
      o.id.toLowerCase().includes(lowerTerm) ||
      o.status.toLowerCase().includes(lowerTerm)
    );
  }, [orders, searchTerm]);

  const filteredTreatmentRecords = useMemo(() => {
    if (!searchTerm) return treatmentRecords;
    const lowerTerm = searchTerm.toLowerCase();
    return treatmentRecords.filter(r => 
      r.staff?.name?.toLowerCase().includes(lowerTerm) ||
      format(new Date(r.createdAt), 'dd MMMM yyyy').toLowerCase().includes(lowerTerm)
    );
  }, [treatmentRecords, searchTerm]);

  const filteredTreatmentCourses = useMemo(() => {
    if (!searchTerm) return treatmentCourses;
    const lowerTerm = searchTerm.toLowerCase();
    return treatmentCourses.filter(c => {
      const title = c.title || c.service?.name?.vi || c.service?.name?.en || 'Treatment Course';
      return (
        title.toLowerCase().includes(lowerTerm) ||
        c.status?.toLowerCase().includes(lowerTerm)
      );
    });
  }, [treatmentCourses, searchTerm]);

  const filteredBeautyJourneys = useMemo(() => {
    if (!searchTerm) return beautyJourneys;
    const lowerTerm = searchTerm.toLowerCase();
    return beautyJourneys.filter(j => {
      const title = typeof j.title === 'string' ? j.title : (j.title?.vi || j.title?.en);
      return (
        title?.toLowerCase().includes(lowerTerm) ||
        j.status?.toLowerCase().includes(lowerTerm)
      );
    });
  }, [beautyJourneys, searchTerm]);

  const filteredReviews = useMemo(() => {
    if (!searchTerm) return reviews;
    const lowerTerm = searchTerm.toLowerCase();
    return reviews.filter(r => {
      const serviceName = r.service?.name?.vi || r.service?.name?.en || r.service?.name || 'Service Review';
      return (
        serviceName.toLowerCase().includes(lowerTerm) ||
        r.comment?.toLowerCase().includes(lowerTerm)
      );
    });
  }, [reviews, searchTerm]);

  // Calculate Favourites
  const favourites = useMemo(() => {
    const serviceCounts: Record<string, number> = {};
    const productCounts: Record<string, number> = {};
    const staffCounts: Record<string, number> = {};

    // Process Bookings for Services and Staff
    bookings.forEach(b => {
      // Services
      const services = Array.isArray(b.service) ? b.service : [b.service];
      services.forEach((s: any) => {
        if (!s) return;
        const name = s.name?.vi || s.name?.en || s.name || 'Unknown Service';
        serviceCounts[name] = (serviceCounts[name] || 0) + 1;
      });

      // Staff
      if (b.staff) {
        const name = b.staff.name || 'Unknown Staff';
        staffCounts[name] = (staffCounts[name] || 0) + 1;
      }
    });

    // Process Orders for Products
    orders.forEach(o => {
      if (o.items && Array.isArray(o.items)) {
        o.items.forEach((item: any) => {
          if (item.type === 'product' && item.product) {
             const p = item.product;
             const name = p.name?.vi || p.name?.en || p.name || 'Unknown Product';
             productCounts[name] = (productCounts[name] || 0) + (item.quantity || 1);
          }
        });
      }
    });

    const getTop3 = (counts: Record<string, number>) => {
        return Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([name]) => name);
    };

    return {
        services: getTop3(serviceCounts),
        products: getTop3(productCounts),
        staff: getTop3(staffCounts)
    };
  }, [bookings, orders]);

  return (
    <div className="h-full p-6 flex flex-col bg-ivy-body-bg overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/webapp/customers">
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
              {isNew && <Badge className="bg-blue-50 hover:bg-blue-600 text-white px-3 py-0.5">New</Badge>}
              {isVIP && <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-0.5 flex items-center gap-1"><Star className="w-3 h-3 fill-current" /> VIP</Badge>}
              {isLoyal && <Badge className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-0.5">Loyal</Badge>}
              <span className="text-gray-300">•</span>
              <span>Joined {format(new Date(customer.createdAt), 'MMMM yyyy')}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
            {crmCustomer && <CustomerEditDialog customer={crmCustomer} />}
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
            <Link href={`/webapp/checkin?customerId=${id}`}>
                <Button variant="outline" className="border-ivy-primary text-ivy-primary hover:bg-ivy-primary/5">
                    Check In
                </Button>
            </Link>
            <Link href={`/webapp/bookings/new?customerId=${id}`}>
                <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white shadow-lg shadow-ivy-primary/20">
                    New Booking
                </Button>
            </Link>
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
                <div className="flex-1">
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">Phone Number</p>
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-ivy-ink font-montserrat text-lg">{customer.phone}</div>
                    {crmCustomer && <InlineFieldEdit customerId={crmCustomer.id} fieldName="phone" label="Phone Number" value={customer.phone} />}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary group-hover:bg-ivy-primary group-hover:text-white transition-colors duration-300">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">Email Address</p>
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-ivy-ink font-futura">{customer.email || 'N/A'}</div>
                    {crmCustomer && <InlineFieldEdit customerId={crmCustomer.id} fieldName="email" label="Email Address" value={customer.email} />}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary group-hover:bg-ivy-primary group-hover:text-white transition-colors duration-300">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">Date of Birth</p>
                    <div className="flex items-center justify-between">
                        <div className="font-medium text-ivy-ink font-montserrat">{customer.dob ? format(new Date(customer.dob), 'dd/MM/yyyy') : 'N/A'}</div>
                        {crmCustomer && <InlineFieldEdit customerId={crmCustomer.id} fieldName="dob" label="Date of Birth" value={customer.dob} type="date" />}
                    </div>
                  </div>
                </div>
              <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary group-hover:bg-ivy-primary group-hover:text-white transition-colors duration-300">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">City</p>
                    <div className="flex items-center justify-between">
                        <div className="font-medium text-ivy-ink font-montserrat">{customer.city || 'N/A'}</div>
                        {crmCustomer && <InlineFieldEdit customerId={crmCustomer.id} fieldName="city" label="City" value={customer.city} />}
                    </div>
                  </div>
                </div>
              <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary group-hover:bg-ivy-primary group-hover:text-white transition-colors duration-300">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">Language</p>
                    <div className="flex items-center justify-between">
                        <div className="font-medium text-ivy-ink font-montserrat">{customer.language === 'vi' ? 'Vietnamese' : 'English'}</div>
                        {crmCustomer && <InlineFieldEdit customerId={crmCustomer.id} fieldName="language" label="Language" value={customer.language} type="select" options={[{label: 'Vietnamese', value: 'vi'}, {label: 'English', value: 'en'}]} />}
                    </div>
                  </div>
                </div>
              {customer.socialMedia && customer.socialMedia.length > 0 && (
                 <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary group-hover:bg-ivy-primary group-hover:text-white transition-colors duration-300">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">Social Media</p>
                    <div className="flex flex-col gap-1">
                        {customer.socialMedia.map((s: any, i: number) => (
                            <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                                {s.platform}: {s.handle}
                            </a>
                        ))}
                    </div>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary group-hover:bg-ivy-primary group-hover:text-white transition-colors duration-300">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">Tracking</p>
                    <div className="text-xs text-gray-600 space-y-1">
                        <div className="flex items-center justify-between">
                            <div>GA: {customer.tracking?.gaId || 'N/A'}</div>
                            {crmCustomer && <InlineFieldEdit customerId={crmCustomer.id} fieldName="tracking.gaId" label="Google Analytics ID" value={customer.tracking?.gaId} fullObject={customer.tracking ? {tracking: customer.tracking} : undefined} />}
                        </div>
                        <div className="flex items-center justify-between">
                            <div>FB: {customer.tracking?.fbPixelId || 'N/A'}</div>
                            {crmCustomer && <InlineFieldEdit customerId={crmCustomer.id} fieldName="tracking.fbPixelId" label="Facebook Pixel ID" value={customer.tracking?.fbPixelId} fullObject={customer.tracking ? {tracking: customer.tracking} : undefined} />}
                        </div>
                        <div className="flex items-center justify-between">
                            <div>TikTok: {customer.tracking?.tiktokPixelId || 'N/A'}</div>
                            {crmCustomer && <InlineFieldEdit customerId={crmCustomer.id} fieldName="tracking.tiktokPixelId" label="TikTok Pixel ID" value={customer.tracking?.tiktokPixelId} fullObject={customer.tracking ? {tracking: customer.tracking} : undefined} />}
                        </div>
                    </div>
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

          {/* Favourites Block */}
          <Card className="border-none shadow-sm bg-white overflow-hidden">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
              <CardTitle className="text-lg font-playfair text-ivy-ink flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                Favourites
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
                <div>
                    <h4 className="text-xs text-gray-400 uppercase tracking-wider font-bold font-montserrat mb-3">Services</h4>
                    <div className="flex flex-wrap gap-2">
                        {favourites.services.length > 0 ? (
                            favourites.services.map((name, i) => (
                                <Badge key={i} variant="secondary" className="bg-pink-50 text-pink-700 hover:bg-pink-100">{name}</Badge>
                            ))
                        ) : (
                            <span className="text-sm text-gray-400 italic">No services yet</span>
                        )}
                    </div>
                </div>
                <div>
                    <h4 className="text-xs text-gray-400 uppercase tracking-wider font-bold font-montserrat mb-3">Products</h4>
                    <div className="flex flex-wrap gap-2">
                        {favourites.products.length > 0 ? (
                            favourites.products.map((name, i) => (
                                <Badge key={i} variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-100">{name}</Badge>
                            ))
                        ) : (
                            <span className="text-sm text-gray-400 italic">No products yet</span>
                        )}
                    </div>
                </div>
                <div>
                    <h4 className="text-xs text-gray-400 uppercase tracking-wider font-bold font-montserrat mb-3">Staff</h4>
                    <div className="flex flex-wrap gap-2">
                        {favourites.staff.length > 0 ? (
                            favourites.staff.map((name, i) => (
                                <Badge key={i} variant="secondary" className="bg-purple-50 text-purple-700 hover:bg-purple-100">{name}</Badge>
                            ))
                        ) : (
                            <span className="text-sm text-gray-400 italic">No staff preference</span>
                        )}
                    </div>
                </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: History Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="bookings" className="w-full">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <TabsList className="w-full md:w-auto justify-start border-b border-gray-200 rounded-none h-auto p-0 bg-transparent overflow-x-auto">
                <TabsTrigger 
                    value="bookings" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-4 md:px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80 whitespace-nowrap"
                >
                    Bookings
                </TabsTrigger>
                <TabsTrigger 
                    value="orders" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-4 md:px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80 whitespace-nowrap"
                >
                    Orders
                </TabsTrigger>
                <TabsTrigger 
                    value="medical" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-4 md:px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80 whitespace-nowrap"
                >
                    Medical
                </TabsTrigger>
                <TabsTrigger 
                    value="communication" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-4 md:px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80 whitespace-nowrap"
                >
                    Communication
                </TabsTrigger>
                <TabsTrigger 
                    value="courses" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-4 md:px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80 whitespace-nowrap"
                >
                    Packages
                </TabsTrigger>
                <TabsTrigger 
                    value="gallery" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-4 md:px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80 whitespace-nowrap"
                >
                    Gallery
                </TabsTrigger>
                <TabsTrigger 
                    value="consents" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-4 md:px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80 whitespace-nowrap"
                >
                    Forms
                </TabsTrigger>
                <TabsTrigger 
                    value="reviews" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-ivy-primary data-[state=active]:text-ivy-primary data-[state=active]:bg-transparent px-4 md:px-8 py-4 font-playfair text-base transition-all hover:text-ivy-primary/80 whitespace-nowrap"
                >
                    Reviews
                </TabsTrigger>
                </TabsList>

                {/* Search Field */}
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input 
                        placeholder="Search history..." 
                        className="pl-9 bg-white border-gray-200 focus:border-ivy-primary focus:ring-ivy-primary/20"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <TabsContent value="bookings" className="animate-in fade-in-50 duration-300">
              <Card className="border-none shadow-sm bg-white">
                <CardContent className="p-0">
                  {filteredBookings.length === 0 ? (
                    <div className="p-12 text-center text-gray-400 font-futura">No booking history found matching your search.</div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {filteredBookings.map((booking) => {
                        // Find review for this booking's services
                        const bookingServiceIds = Array.isArray(booking.service) 
                            ? booking.service.map((s: any) => s.id) 
                            : [booking.service?.id];
                        
                        const review = reviews.find(r => 
                            r.service && bookingServiceIds.includes(typeof r.service === 'string' ? r.service : r.service.id)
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
                  {filteredOrders.length === 0 ? (
                    <div className="p-12 text-center text-gray-400 font-futura">No order history found matching your search.</div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {filteredOrders.map((order) => (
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
                    <Link href={`/webapp/customers/${id}/medical/new`}>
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
                            {filteredTreatmentRecords.length === 0 ? (
                                <div className="p-12 text-center text-gray-400 font-futura">No treatment records found matching your search.</div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {filteredTreatmentRecords.map((record) => (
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
                    <Link href={`/webapp/treatment-plans/new?customerId=${id}`}>
                        <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">Create New Plan</Button>
                    </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredTreatmentCourses.length === 0 ? (
                    <div className="p-12 text-center bg-white rounded-xl border border-dashed border-gray-200">
                        <p className="text-gray-500">No treatment courses found matching your search.</p>
                    </div>
                  ) : (
                    filteredTreatmentCourses.map((course) => {
                      const isUnlimited = course.policy === 'unlimited';
                      const isClinical = course.classification === 'clinical';
                      const remaining = isUnlimited ? 9999 : (course.totalSessions - course.completedSessions);
                      const progress = isUnlimited ? 100 : Math.min((course.completedSessions / course.totalSessions) * 100, 100);

                      return (
                      <Card key={course.id} className="border-none shadow-sm bg-white overflow-hidden mb-4">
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
                                <span>Exp: {course.endDate ? format(new Date(course.endDate), 'dd MMM yyyy') : 'Never'}</span>
                              </div>
                            </div>
                            <div className="text-right flex items-center gap-4">
                              {isUnlimited ? (
                                <Badge className="bg-blue-100 text-blue-800 text-lg px-3 py-1 border-blue-200">∞ Unlimited</Badge>
                              ) : (
                                <div>
                                  <p className="text-3xl font-bold text-ivy-primary font-montserrat">
                                      {remaining} <span className="text-sm text-gray-400 font-normal">Left</span>
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                          {/* Progress Bar - Only for Clinical or Fixed Packages to show usage history */}
                          {!isUnlimited && (
                            <div className="mb-6">
                                <div className="flex justify-between text-xs text-gray-500 mb-1">
                                    <span>Progress</span>
                                    <span>{course.completedSessions} / {course.totalSessions} used</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2.5">
                                    <div 
                                    className="bg-ivy-primary h-2.5 rounded-full transition-all duration-500" 
                                    style={{ width: `${progress}%` }}
                                    ></div>
                                </div>
                            </div>
                          )}

                          <div className="flex justify-end gap-3">
                             <Button variant="outline" size="sm">History</Button>
                             <RedeemSessionModal 
                                courseId={course.id}
                                courseTitle={course.title || course.service?.name?.vi || 'Package'}
                                remainingSessions={remaining}
                                isUnlimited={isUnlimited}
                                trigger={<Button className="bg-ivy-primary text-white hover:bg-ivy-primary/90">Sử Dụng (Redeem)</Button>}
                             />
                             <CourseActions courseId={course.id} status={course.status} />
                          </div>
                        </CardContent>
                      </Card>
                    )})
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
                    <Link href={`/webapp/beauty-journeys/new?customerId=${id}`}>
                        <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">Start Beauty Journey</Button>
                    </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredBeautyJourneys.length === 0 ? (
                    <div className="col-span-full p-12 text-center bg-white rounded-xl border border-dashed border-gray-200">
                        <p className="text-gray-500">No beauty journeys found matching your search.</p>
                    </div>
                  ) : (
                    filteredBeautyJourneys.map((journey) => (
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
                    <Link href={`/webapp/consent-forms/request?customerId=${id}`}>
                        <Button variant="outline" className="border-ivy-primary text-ivy-primary hover:bg-ivy-primary/5">Request New Consent</Button>
                    </Link>
                </div>
            </TabsContent>

            <TabsContent value="reviews" className="animate-in fade-in-50 duration-300">
              <Card className="border-none shadow-sm bg-white">
                <CardContent className="p-0">
                  {filteredReviews.length === 0 ? (
                    <div className="p-12 text-center text-gray-400 font-futura">No reviews found matching your search.</div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {filteredReviews.map((review) => (
                        <div key={review.id} className="p-6 hover:bg-gray-50/50 transition-colors">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="flex">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                                        ))}
                                    </div>
                                    <span className="text-sm font-bold text-gray-900">{review.rating}.0</span>
                                </div>
                                <p className="font-medium text-ivy-ink font-playfair">
                                    {review.service?.name?.vi || review.service?.name?.en || review.service?.name || 'Service Review'}
                                </p>
                            </div>
                            <span className="text-xs text-gray-500 font-futura">{format(new Date(review.createdAt), 'dd MMM yyyy')}</span>
                          </div>
                          <p className="text-gray-600 font-futura text-sm italic">"{review.comment}"</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="communication" className="animate-in fade-in-50 duration-300">
              <Card className="border-none shadow-sm bg-white">
                <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4 flex flex-row items-center justify-between">
                  <CardTitle className="text-lg font-playfair text-ivy-ink">Chat History</CardTitle>
                  <Link href={`/webapp/support/inbox?customerId=${id}`}>
                    <Button size="sm" className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">Open Inbox</Button>
                  </Link>
                </CardHeader>
                <CardContent className="p-0">
                  {chatSessions && chatSessions.length === 0 ? (
                    <div className="p-12 text-center text-gray-400 font-futura">No chat history found.</div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {chatSessions?.map((session) => (
                        <div key={session.id} className="p-6 hover:bg-gray-50/50 transition-colors flex justify-between items-center">
                          <div className="flex items-center gap-4">
                             <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${session.source === 'zalo' ? 'bg-blue-500' : 'bg-gray-400'}`}>
                                {session.source === 'zalo' ? 'Z' : 'C'}
                             </div>
                             <div>
                                <div className="flex items-center gap-2">
                                    <h4 className="font-bold text-gray-900">{session.source === 'zalo' ? 'Zalo Chat' : 'Web Chat'}</h4>
                                    <Badge variant="outline" className={session.status === 'active' ? 'text-green-600 bg-green-50' : 'text-gray-500'}>
                                        {session.status}
                                    </Badge>
                                </div>
                                <p className="text-sm text-gray-500 mt-1">Last active: {format(new Date(session.updatedAt), 'dd MMM yyyy HH:mm')}</p>
                             </div>
                          </div>
                          <Link href={`/webapp/support/inbox?sessionId=${session.id}`}>
                             <Button variant="ghost" size="sm">View Chat</Button>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
