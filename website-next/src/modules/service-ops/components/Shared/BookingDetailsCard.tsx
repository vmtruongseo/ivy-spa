'use client';

import React, { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Phone, Mail, MessageCircle, Calendar as CalendarIcon, User, Clock, Sparkles, Video } from 'lucide-react';
import { Button } from "@/components/ui/button";
import CheckInButton from "@/modules/service-ops/components/Dashboard/CheckInButton";
import BookingStatusSelector from "@/modules/sales/components/POS/BookingStatusSelector";
import BookingJourneyTracker from "@/modules/sales/components/POS/BookingJourneyTracker";
import { getLocalizedName } from '@/lib/utils';

interface BookingDetailsCardProps {
  booking: any;
  staffList: any[];
  onStatusChange: (status: string) => void;
  onStaffChange: (staffId: string) => void;
  onSendInstructions?: (type: 'pre-treatment' | 'after-care') => void;
  onClose: () => void;
  onGoToPOS: () => void;
}

export default function BookingDetailsCard({
  booking,
  staffList,
  onStatusChange,
  onStaffChange,
  onSendInstructions,
  onClose,
  onGoToPOS
}: BookingDetailsCardProps) {
  const [recommendedStaffIds, setRecommendedStaffIds] = useState<string[]>([]);
  const [isLoadingRecommendation, setIsLoadingRecommendation] = useState(false);
  const [showJourneyTracker, setShowJourneyTracker] = useState(true);

  React.useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch('/api/globals/module-config');
        const data = await res.json();
        // Check if the field exists (it might be undefined if not set yet)
        if (data && typeof data.enableJourneyTracker !== 'undefined') {
            setShowJourneyTracker(data.enableJourneyTracker);
        }
      } catch (error) {
        console.error("Failed to fetch module config", error);
      }
    };
    fetchConfig();
  }, []);

  const handleRecommendStaff = async () => {
    setIsLoadingRecommendation(true);
    try {
      // Handle service ID extraction (could be array or object)
      let serviceId = '';
      if (Array.isArray(booking.service)) {
        serviceId = booking.service[0]?.id || booking.service[0];
      } else {
        serviceId = booking.service?.id || booking.service;
      }

      if (!serviceId) return;

      const res = await fetch(`/api/staff/recommend?serviceId=${serviceId}&startTime=${booking.startTime}&endTime=${booking.endTime}`);
      const data = await res.json();
      
      if (data.recommended) {
        setRecommendedStaffIds(data.recommended.map((s: any) => s.id));
        // Optional: Auto-select if only one recommended and current is empty
        if (data.recommended.length === 1 && !booking.staff) {
            onStaffChange(data.recommended[0].id);
        }
      }
    } catch (e) {
      console.error("Failed to get recommendations", e);
    } finally {
      setIsLoadingRecommendation(false);
    }
  };

  if (!booking) return null;

  return (
    <div className="grid gap-8 py-6 bg-white">
      {/* Journey Tracker */}
      {showJourneyTracker && (
        <div className="px-2">
          <BookingJourneyTracker status={booking.status} statusHistory={booking.statusHistory} />
        </div>
      )}

      {/* Customer Info Section */}
      <div className="bg-gray-50 p-6 rounded-xl space-y-4 border border-gray-100">
        <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 uppercase tracking-wider">
          <User className="w-4 h-4 text-ivy-primary" /> Customer Information
        </h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs text-gray-500 mb-1">Name</p>
            <p className="font-medium text-base">{getLocalizedName(booking.customer) || 'Guest'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Phone</p>
            <p className="font-medium text-base">{booking.customer?.phone}</p>
          </div>
          {booking.customer?.email && (
            <div className="col-span-2">
              <p className="text-xs text-gray-500 mb-1">Email</p>
              <p className="font-medium">{booking.customer.email}</p>
            </div>
          )}
        </div>
        
        {/* Contact Actions */}
        <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200">
          <Button variant="outline" size="sm" className="flex-1 gap-2 h-9" onClick={() => window.open(`tel:${booking.customer?.phone}`)}>
            <Phone className="w-3 h-3" /> Call
          </Button>
          <Button variant="outline" size="sm" className="flex-1 gap-2 h-9" onClick={() => window.open(`sms:${booking.customer?.phone}`)}>
            <MessageCircle className="w-3 h-3" /> SMS
          </Button>
          {booking.location?.type === 'virtual' && (
             <Button variant="outline" size="sm" className="flex-1 gap-2 h-9 text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => {
                 const isInternal = booking.meetingPlatform === 'internal';
                 const url = booking.meetingLink || (isInternal ? `/webapp/call/${booking.id}` : 'https://meet.google.com/');
                 window.open(url, '_blank');
             }}>
                <Video className="w-3 h-3" /> {booking.meetingPlatform === 'internal' ? 'Join Internal Call' : 'Join Video'}
             </Button>
          )}
          {booking.customer?.email && (
            <Button variant="outline" size="sm" className="flex-1 gap-2 h-9" onClick={() => window.open(`mailto:${booking.customer.email}`)}>
              <Mail className="w-3 h-3" /> Email
            </Button>
          )}
        </div>
      </div>

      {/* Service Info Section */}
      <div className="space-y-4 px-2">
        <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 uppercase tracking-wider">
          <CalendarIcon className="w-4 h-4 text-ivy-primary" /> Appointment Details
        </h3>
        <div className="grid grid-cols-2 gap-6">
          <div className="col-span-2">
            <p className="text-xs text-gray-500 mb-1">Service</p>
            <p className="font-medium text-xl text-ivy-primary font-playfair">{getLocalizedName(booking.service) || 'Service'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Date</p>
            <p className="font-medium text-base">
              {format(parseISO(booking.startTime), 'EEEE, d MMMM yyyy', { locale: vi })}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Time</p>
            <p className="font-medium text-base">
              {format(parseISO(booking.startTime), 'HH:mm')} - {booking.endTime ? format(parseISO(booking.endTime), 'HH:mm') : '...'}
              <span className="text-gray-400 text-xs ml-1 font-normal">({booking.service?.duration} min)</span>
            </p>
          </div>
          <div className="col-span-2">
            <div className="flex justify-between items-center mb-2">
                <p className="text-xs text-gray-500">Assigned Staff</p>
                <button 
                    onClick={handleRecommendStaff}
                    disabled={isLoadingRecommendation}
                    className="text-xs flex items-center gap-1 text-ivy-primary hover:underline disabled:opacity-50"
                >
                    <Sparkles className="w-3 h-3" />
                    {isLoadingRecommendation ? 'Checking...' : 'Smart Assign'}
                </button>
            </div>
            <select 
                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-ivy-primary/20 focus:border-ivy-primary outline-none transition-all"
                value={booking.staff?.id || ''}
                onChange={(e) => onStaffChange(e.target.value)}
            >
                <option value="">-- Select Staff --</option>
                {staffList.map((staff: any) => {
                    const isRecommended = recommendedStaffIds.includes(staff.id);
                    const displayTitle = staff.title?.vi || staff.title?.en || staff.title || staff.role || 'Staff';
                    return (
                        <option key={staff.id} value={staff.id} className={isRecommended ? 'font-bold text-green-600' : ''}>
                            {isRecommended ? '✨ ' : ''}{staff.name} ({displayTitle})
                        </option>
                    );
                })}
            </select>
            {recommendedStaffIds.length > 0 && (
                <p className="text-xs text-green-600 mt-1">
                    Found {recommendedStaffIds.length} recommended staff available.
                </p>
            )}
          </div>
          {booking.notes && (
            <div className="col-span-2">
              <p className="text-xs text-gray-500">Notes</p>
              <p className="text-sm bg-yellow-50 p-2 rounded border border-yellow-100 text-gray-700">
                {booking.notes}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Actions Footer */}
      <div className="flex flex-col gap-4 pt-4 border-t">
        {/* Email Actions */}
        {onSendInstructions && (
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 text-blue-600 border-blue-200 hover:bg-blue-50"
              onClick={() => onSendInstructions('pre-treatment')}
              disabled={booking.status === 'pending' || booking.status === 'cancelled'}
            >
              <Mail className="w-3 h-3 mr-2" /> Send Pre-Treatment
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 text-purple-600 border-purple-200 hover:bg-purple-50"
              onClick={() => onSendInstructions('after-care')}
              disabled={booking.status === 'pending' || booking.status === 'cancelled'}
            >
              <Mail className="w-3 h-3 mr-2" /> Send Aftercare
            </Button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2 justify-between items-center">
          <div className="flex gap-2 items-center w-full sm:w-auto">
            <BookingStatusSelector 
                bookingId={booking.id} 
                currentStatus={booking.status} 
                onStatusChange={onStatusChange}
            />
            {booking.status === 'confirmed' && (
                <CheckInButton bookingId={booking.id} currentStatus={booking.status} />
            )}
          </div>
          <div className="flex gap-2 w-full sm:w-auto justify-end">
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
