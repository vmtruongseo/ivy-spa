'use client';

import React, { useEffect, useState } from 'react';
import { useDocumentInfo } from '@payloadcms/ui';
import { format } from 'date-fns';

// Types would normally be imported from payload-types
type Customer = any;
type TreatmentCourse = any;
type Booking = any;

const CustomerProfile360Field: React.FC<any> = (props) => {
  const { id } = useDocumentInfo();
  const [courses, setCourses] = useState<TreatmentCourse[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [galleryImages, setGalleryImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        // 1. Fetch Customer Details first to get Email
        const customerRes = await fetch(`/api/customers/${id}`);
        const customerData = await customerRes.json();
        const customerEmail = customerData.email;

        // 2. Fetch all related data
        const promises = [
          fetch(`/api/treatment-courses?where[customer][equals]=${id}&depth=1`),
          fetch(`/api/bookings?where[customer][equals]=${id}&sort=-startDate&limit=10`),
          fetch(`/api/orders?where[customer][equals]=${id}&sort=-createdAt&limit=10`),
          fetch(`/api/reviews?where[customer][equals]=${id}&sort=-date&limit=10`),
          fetch(`/api/beauty-journeys?where[customer][equals]=${id}&depth=1`),
          fetch(`/api/galleries?where[customer][equals]=${id}&depth=1`),
          fetch(`/api/chat-sessions?where[customer][equals]=${id}&sort=-updatedAt&limit=10`)
        ];

        // Only fetch tickets if email exists
        if (customerEmail) {
            promises.push(fetch(`/api/contact-submissions?where[email][equals]=${customerEmail}&sort=-createdAt&limit=10`));
        }

        const results = await Promise.all(promises);
        
        const coursesRes = results[0];
        const bookingsRes = results[1];
        const ordersRes = results[2];
        const reviewsRes = results[3];
        const journeysRes = results[4];
        const galleriesRes = results[5];
        const chatsRes = results[6];
        const ticketsRes = customerEmail ? results[7] : null;

        const coursesData = await coursesRes.json();
        const bookingsData = await bookingsRes.json();
        const ordersData = await ordersRes.json();
        const reviewsData = await reviewsRes.json();
        const journeysData = await journeysRes.json();
        const galleriesData = await galleriesRes.json();
        const chatsData = await chatsRes.json();
        const ticketsData = ticketsRes ? await ticketsRes.json() : { docs: [] };

        setCourses(coursesData.docs || []);

        // Combine and sort activities
        const combinedActivities = [
          ...(bookingsData.docs || []).map((b: any) => ({ ...b, activityType: 'booking', date: b.startDate })),
          ...(ordersData.docs || []).map((o: any) => ({ ...o, activityType: 'order', date: o.createdAt })),
          ...(reviewsData.docs || []).map((r: any) => ({ ...r, activityType: 'review', date: r.date })),
          ...(ticketsData.docs || []).map((t: any) => ({ ...t, activityType: 'ticket', date: t.createdAt })),
          ...(chatsData.docs || []).map((c: any) => ({ ...c, activityType: 'chat', date: c.updatedAt })),
        ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
         .slice(0, 15); // Increased limit to 15

        setActivities(combinedActivities);

        // Extract images from Beauty Journeys AND Galleries
        const journeyImages = (journeysData.docs || []).flatMap((j: any) => {
            const imgs = [];
            if (j.beforeImage?.url) imgs.push({ url: j.beforeImage.url, type: 'Before (Journey)', title: j.title });
            if (j.afterImage?.url) imgs.push({ url: j.afterImage.url, type: 'After (Journey)', title: j.title });
            return imgs;
        });

        const galleryImagesData = (galleriesData.docs || []).flatMap((g: any) => {
             const imgs = [];
             if (g.beforeImage?.url) imgs.push({ url: g.beforeImage.url, type: 'Before (Gallery)', title: g.title });
             if (g.afterImage?.url) imgs.push({ url: g.afterImage.url, type: 'After (Gallery)', title: g.title });
             return imgs;
        });

        setGalleryImages([...journeyImages, ...galleryImagesData]);

        setLoading(false);
      } catch (error) {
        console.error('Error fetching profile 360 data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (!id) return null;
  if (loading) return <div className="p-4">Loading Profile 360...</div>;

  return (
    <div className="profile-360-container p-4 bg-gray-50 rounded-lg border border-gray-200 mt-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Customer Profile 360</h2>

      {/* 1. Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-4 rounded shadow-sm border-l-4 border-blue-500">
          <p className="text-sm text-gray-500">Total Visits</p>
          <p className="text-xl font-bold">{activities.filter(a => a.activityType === 'booking').length}+</p>
        </div>
        <div className="bg-white p-4 rounded shadow-sm border-l-4 border-green-500">
          <p className="text-sm text-gray-500">Active Courses</p>
          <p className="text-xl font-bold">{courses.filter((c: any) => c.status === 'active').length}</p>
        </div>
        <div className="bg-white p-4 rounded shadow-sm border-l-4 border-purple-500">
          <p className="text-sm text-gray-500">Satisfaction</p>
          <p className="text-xl font-bold">
             {activities.filter(a => a.activityType === 'review').length > 0 
                ? (activities.filter(a => a.activityType === 'review').reduce((acc, curr) => acc + curr.rating, 0) / activities.filter(a => a.activityType === 'review').length).toFixed(1)
                : 'N/A'}
             /5.0
          </p>
        </div>
        <div className="bg-white p-4 rounded shadow-sm border-l-4 border-yellow-500">
          <p className="text-sm text-gray-500">Last Activity</p>
          <p className="text-lg font-semibold">
            {activities[0] ? format(new Date(activities[0].date), 'MMM dd, yyyy') : 'None'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 2. Treatment Courses */}
        <div className="bg-white p-6 rounded shadow-sm">
          <h3 className="text-lg font-semibold mb-4 border-b pb-2">Treatment Courses</h3>
          {courses.length === 0 ? (
            <p className="text-gray-500 italic">No treatment courses found.</p>
          ) : (
            <div className="space-y-4">
              {courses.map((course: any) => (
                <div key={course.id} className="border rounded p-3 hover:bg-gray-50 transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-blue-600">{course.title}</h4>
                      <p className="text-sm text-gray-600">{course.service?.title || 'Custom Service'}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      course.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {course.status}
                    </span>
                  </div>
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-blue-600 h-2.5 rounded-full" 
                        style={{ width: `${(course.completedSessions / course.totalSessions) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-right mt-1 text-gray-500">
                      {course.completedSessions} / {course.totalSessions} Sessions
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Recent Activity / History */}
        <div className="bg-white p-6 rounded shadow-sm">
          <h3 className="text-lg font-semibold mb-4 border-b pb-2">Recent Activity</h3>
          <div className="space-y-4">
            {activities.length === 0 ? (
                <p className="text-gray-500 italic">No recent activity.</p>
            ) : (
                activities.map((activity: any) => (
                <div key={activity.id} className="flex items-start space-x-3">
                    <div className={`flex-shrink-0 w-2 h-2 mt-2 rounded-full ${
                        activity.activityType === 'booking' ? 'bg-blue-400' :
                        activity.activityType === 'order' ? 'bg-green-400' : 
                        activity.activityType === 'ticket' ? 'bg-red-400' : 
                        activity.activityType === 'chat' ? 'bg-teal-400' : 'bg-purple-400'
                    }`}></div>
                    <div>
                    <p className="text-sm font-medium">
                        {activity.activityType === 'booking' && <>Booked <span className="text-gray-800">{activity.service?.title}</span></>}
                        {activity.activityType === 'order' && <>Purchased Order <span className="text-gray-800">#{activity.id.substring(0, 8)}</span></>}
                        {activity.activityType === 'review' && <>Left a Review ({activity.rating} Stars)</>}
                        {activity.activityType === 'ticket' && <>Support Ticket: <span className="text-gray-800">{activity.name}</span> - {activity.status}</>}
                        {activity.activityType === 'chat' && <>Chat Session ({activity.source})</>}
                    </p>
                    <p className="text-xs text-gray-500">
                        {format(new Date(activity.date), 'MMM dd, yyyy HH:mm')}
                    </p>
                    {activity.activityType === 'ticket' && (
                        <p className="text-xs text-gray-600 mt-1 italic">"{activity.message?.substring(0, 60)}..."</p>
                    )}
                    {activity.activityType === 'chat' && (
                        <div className="mt-1">
                            {activity.sentiment && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full mr-2 ${
                                    activity.sentiment === 'Positive' ? 'bg-green-100 text-green-800' :
                                    activity.sentiment === 'Negative' ? 'bg-red-100 text-red-800' :
                                    'bg-gray-100 text-gray-800'
                                }`}>
                                    {activity.sentiment}
                                </span>
                            )}
                            {activity.summary && (
                                <p className="text-xs text-gray-600 italic bg-gray-50 p-1 rounded border border-gray-100 inline-block">
                                    AI Summary: "{activity.summary}"
                                </p>
                            )}
                        </div>
                    )}
                    </div>
                </div>
                ))
            )}
          </div>
        </div>
      </div>

      {/* 4. Gallery Preview */}
      <div className="mt-8 bg-white p-6 rounded shadow-sm">
        <h3 className="text-lg font-semibold mb-4 border-b pb-2">Treatment Gallery</h3>
        {galleryImages.length === 0 ? (
             <div className="text-gray-500 italic">No gallery images found.</div>
        ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {galleryImages.map((img: any, idx: number) => (
                <div key={idx} className="relative group">
                    <img src={img.url} alt={img.title} className="w-full h-32 object-cover rounded shadow-sm" />
                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 text-center rounded-b">
                        {img.type}
                    </div>
                </div>
            ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default CustomerProfile360Field;
