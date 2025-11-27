import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Star, DollarSign, Clock, Award, FileText, TrendingUp, Plus } from "lucide-react";
import { format } from "date-fns";
import { CreateShiftDialog } from "@/components/admin/staff/CreateShiftDialog";
import { CreateReviewDialog } from "@/components/admin/staff/CreateReviewDialog";

export default async function StaffDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const payload = await getPayloadClient();
  const staffId = resolvedParams.id;

  // Fetch Staff Details
  const staff = await payload.findByID({
    collection: 'users',
    id: staffId,
  });

  // Fetch Recent Bookings (Activity)
  const { docs: bookings } = await payload.find({
    collection: 'bookings',
    where: {
      staff: { equals: staffId },
    },
    limit: 10,
    sort: '-startTime',
    depth: 1,
  });

  // Fetch Performance Reviews
  const { docs: reviews } = await payload.find({
    collection: 'performance-reviews' as any,
    where: {
      staff: { equals: staffId },
    },
    sort: '-reviewDate',
  });

  // Fetch Rosters (Schedule)
  const { docs: rosters } = await payload.find({
    collection: 'rosters',
    where: {
      staff: { equals: staffId },
      date: { greater_than_equal: new Date().toISOString() },
    },
    limit: 5,
    sort: 'date',
  });

  // --- Real Stats Calculation ---
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  // 1. Total Bookings (All time or This Month?) -> Let's do This Month for KPI
  const { totalDocs: monthBookingsCount } = await payload.find({
    collection: 'bookings',
    where: {
      staff: { equals: staffId },
      startTime: { greater_than_equal: startOfMonth.toISOString() },
      status: { equals: 'completed' },
    },
    limit: 0,
  });

  // 2. Revenue (This Month) - Mock calculation based on booking count * avg price
  // In a real scenario, we would aggregate Order items linked to this staff.
  const revenue = monthBookingsCount * 850000; 

  // 3. Avg Rating
  // Fetch reviews for this staff
  const { docs: staffReviews } = await payload.find({
    collection: 'reviews',
    where: {
      staff: { equals: staffId },
    },
    limit: 50,
  });
  
  const avgRating = staffReviews.length > 0 
    ? (staffReviews.reduce((acc: number, r: any) => acc + (r.rating || 0), 0) / staffReviews.length).toFixed(1)
    : 'N/A';

  return (
    <div className="space-y-6">
      {/* Header Profile */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-start gap-8">
        <Avatar className="h-32 w-32 border-4 border-white shadow-md">
          <AvatarImage src={(staff.image as any)?.url} />
          <AvatarFallback className="text-2xl">{staff.name?.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-playfair font-bold text-gray-900">{staff.name}</h1>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="secondary" className="capitalize">
                  {staff.roles?.map((r: any) => (typeof r === 'string' ? r : r.name)).join(', ')}
                </Badge>
                <Badge variant="outline" className="capitalize border-ivy-primary text-ivy-primary">{staff.staffGrade || 'Junior'}</Badge>
                <span className="text-gray-500 text-sm flex items-center gap-1 ml-2">
                  <Clock size={14} /> Joined Nov 2023
                </span>
              </div>
            </div>
            <Button>Edit Profile</Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-gray-100">
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-medium">{staff.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Phone</p>
              <p className="font-medium">{staff.phone || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Branch</p>
              <p className="font-medium">{(staff.location as any)?.name || 'Unassigned'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none shadow-sm">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Revenue (MTD)</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumSignificantDigits: 3 }).format(revenue)}
              </h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <Calendar size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Bookings (MTD)</p>
              <h3 className="text-2xl font-bold text-gray-900">{monthBookingsCount}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-yellow-100 text-yellow-600 rounded-lg">
              <Star size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Avg Rating</p>
              <h3 className="text-2xl font-bold text-gray-900">{avgRating}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Commission</p>
              <h3 className="text-2xl font-bold text-gray-900">{staff.commissionRate || 0}%</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="activity" className="space-y-6">
        <TabsList>
          <TabsTrigger value="activity">Activity Log</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="reviews">Performance Reviews</TabsTrigger>
          <TabsTrigger value="certifications">Certifications</TabsTrigger>
        </TabsList>

        <TabsContent value="activity">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {bookings.map((booking: any) => (
                  <div key={booking.id} className="flex items-start gap-4 pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                    <div className="w-2 h-2 mt-2 rounded-full bg-ivy-primary" />
                    <div>
                      <p className="font-medium text-gray-900">
                        Completed service <span className="text-ivy-primary">{(booking.service as any)?.name?.en}</span>
                      </p>
                      <p className="text-sm text-gray-500">
                        For customer {(booking.customer as any)?.name} • {format(new Date(booking.startTime), 'MMM dd, HH:mm')}
                      </p>
                    </div>
                  </div>
                ))}
                {bookings.length === 0 && <p className="text-gray-500">No recent activity found.</p>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule">
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Upcoming Shifts</CardTitle>
              <CreateShiftDialog 
                staffId={staffId} 
                locationId={(staff.location as any)?.id || (typeof staff.location === 'string' ? staff.location : '')} 
              />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {rosters.map((roster: any) => (
                  <div key={roster.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-white rounded border border-gray-200">
                        <Calendar size={20} className="text-gray-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{format(new Date(roster.date), 'EEEE, MMM dd')}</p>
                        <p className="text-sm text-gray-500 capitalize">{roster.shift} Shift</p>
                      </div>
                    </div>
                    <Badge variant="outline">{roster.status}</Badge>
                  </div>
                ))}
                {rosters.length === 0 && <p className="text-gray-500">No upcoming shifts scheduled.</p>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews">
          <div className="flex justify-end mb-4">
            <CreateReviewDialog staffId={staffId} />
          </div>
          <div className="space-y-4">
            {reviews.map((review: any) => (
              <Card key={review.id} className="border-none shadow-sm">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-gray-900">{review.period} Review</h3>
                      <p className="text-sm text-gray-500">Reviewed by {(review.reviewer as any)?.name} on {format(new Date(review.reviewDate), 'MMM dd, yyyy')}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-ivy-primary">{review.overallScore?.toFixed(1)}</span>
                      <span className="text-gray-400">/ 5.0</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-500">Strengths</p>
                      <p className="text-sm">{review.strengths}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Improvements</p>
                      <p className="text-sm">{review.improvements}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {reviews.length === 0 && (
              <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                <p className="text-gray-500">No performance reviews yet.</p>
                <Button variant="link" className="text-ivy-primary">Create first review</Button>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="certifications">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>Licenses & Certifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {staff.certifications?.map((cert: any, index: number) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-lg flex items-start gap-4">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded">
                      <Award size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{cert.name}</h4>
                      <p className="text-sm text-gray-500">{cert.issuingBody}</p>
                      <p className="text-xs text-gray-400 mt-2">Expires: {format(new Date(cert.expiryDate), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                ))}
                {(!staff.certifications || staff.certifications.length === 0) && (
                  <p className="text-gray-500 col-span-2">No certifications recorded.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
