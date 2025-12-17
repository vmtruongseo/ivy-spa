'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { format, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Phone, Mail, MessageCircle, Calendar as CalendarIcon, User, Clock, Sparkles, Video, CreditCard, Plus, X, Edit2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { StaffSelect } from "@/components/ui/staff-select";
import CheckInButton from "@/modules/service-ops/components/Dashboard/CheckInButton";
import BookingStatusSelector from "@/modules/sales/components/POS/BookingStatusSelector";
import BookingJourneyTracker from "@/modules/sales/components/POS/BookingJourneyTracker";
import { getLocalizedName, formatCurrency } from '@/lib/utils';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface BookingDetailsCardProps {
  booking: any;
  staffList: any[];
  servicesList?: any[];
  onStatusChange: (status: string) => void;
  onStaffChange: (staffId: string) => void;
  onServiceChange?: (serviceId: string) => void;
  onSendInstructions?: (type: 'pre-treatment' | 'after-care') => void;
  onClose: () => void;
  onGoToPOS: () => void;
  onEditCustomer?: () => void;
  onAddService?: () => void;
  onRemoveService?: (index: number) => void;
  canEdit?: boolean;
}

export default function BookingDetailsCard({
  booking,
  staffList,
  servicesList = [],
  onStatusChange,
  onStaffChange,
  onServiceChange,
  onSendInstructions,
  onClose,
  onGoToPOS,
  onEditCustomer,
  onAddService,
  onRemoveService,
  canEdit = false
}: BookingDetailsCardProps) {
  const { data: financeSettings } = useSWR('/api/globals/finance-settings', fetcher);
  // Ensure currency is a string code
  const rawCurrency = financeSettings?.currency;
  const currency = (typeof rawCurrency === 'object' && rawCurrency !== null) 
      ? (rawCurrency.code || rawCurrency.id || 'CAD') 
      : (rawCurrency || 'CAD');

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

  const formattedServicesList = servicesList.map((service: any) => ({
    id: service.id,
    name: getLocalizedName(service) || 'Unknown Service'
  }));

  const formattedStaffList = staffList.map((staff: any) => {
    const isRecommended = recommendedStaffIds.includes(staff.id);
    const displayTitle = staff.title?.vi || staff.title?.en || staff.title || staff.role || 'Staff';
    return {
        id: staff.id,
        name: `${isRecommended ? '✨ ' : ''}${staff.name} (${displayTitle})`
    };
  });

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
        <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 uppercase tracking-wider">
            <User className="w-4 h-4 text-ivy-primary" /> Customer Information
            </h3>
            {canEdit && onEditCustomer && (
                <Button variant="ghost" size="sm" onClick={onEditCustomer} className="h-6 text-xs text-ivy-primary hover:text-ivy-primary/80 hover:bg-ivy-primary/10">
                    <Edit2 className="w-3 h-3 mr-1" /> Edit
                </Button>
            )}
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs text-gray-500 mb-1">Name</p>
            <p className="font-medium text-base">{getLocalizedName(booking.customer) || 'Guest'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Date of Birth</p>
            <p className="font-medium text-base">
              {booking.customer?.dob ? format(new Date(booking.customer.dob), 'dd/MM/yyyy') : 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Phone</p>
            <p className="font-medium text-base">{booking.customer?.phone}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Email</p>
            <p className="font-medium text-base truncate" title={booking.customer?.email}>
              {booking.customer?.email || 'N/A'}
            </p>
          </div>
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
            <div className="flex justify-between items-center mb-1">
                <p className="text-xs text-gray-500">Service</p>
                {canEdit && onAddService && (
                    <Button variant="ghost" size="sm" onClick={onAddService} className="h-6 text-xs text-ivy-primary hover:text-ivy-primary/80 hover:bg-ivy-primary/10">
                        <Plus className="w-3 h-3 mr-1" /> Add Service
                    </Button>
                )}
            </div>
            {onServiceChange && !Array.isArray(booking.service) ? (
                <StaffSelect 
                    staff={formattedServicesList}
                    value={booking.service?.id || (typeof booking.service === 'string' ? booking.service : '')}
                    onSelect={(value) => onServiceChange(value)}
                    placeholder="-- Select Service --"
                    className="w-full font-playfair text-lg"
                />
            ) : (
                <div className="font-medium text-xl text-ivy-primary font-playfair">
                    {Array.isArray(booking.service) ? (
                        <ul className="space-y-2 mt-1">
                            {booking.service.map((s: any, i: number) => {
                                const serviceObj = typeof s === 'string' 
                                    ? servicesList?.find(service => service.id === s) 
                                    : s;
                                const name = getLocalizedName(serviceObj) || (typeof s === 'string' ? 'Loading...' : 'Unknown Service');
                                const duration = serviceObj?.duration ? `${serviceObj.duration} min` : '';
                                const price = serviceObj?.price ? formatCurrency(serviceObj.price, currency) : '';

                                return (
                                    <li key={i} className="flex flex-col sm:flex-row sm:justify-between sm:items-center text-base border-b border-dashed border-gray-200 pb-2 last:border-0 last:pb-0 group">
                                        <div className="flex items-center justify-between w-full sm:w-auto">
                                            <span className="flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-ivy-primary shrink-0"></span>
                                                {name}
                                            </span>
                                            {canEdit && onRemoveService && (
                                                <button 
                                                    onClick={() => onRemoveService(i)}
                                                    className="ml-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity sm:hidden"
                                                    title="Remove service"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                        <span className="text-sm text-gray-500 font-sans pl-3.5 sm:pl-0 flex items-center gap-2">
                                            {duration && <span>{duration}</span>}
                                            {duration && price && <span className="text-gray-300">|</span>}
                                            {price && <span className="font-medium text-gray-700">{price}</span>}
                                            {canEdit && onRemoveService && (
                                                <button 
                                                    onClick={() => onRemoveService(i)}
                                                    className="ml-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block"
                                                    title="Remove service"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            )}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        (() => {
                             const s = booking.service;
                             const serviceObj = typeof s === 'string' 
                                    ? servicesList?.find(service => service.id === s) 
                                    : s;
                             const name = getLocalizedName(serviceObj) || 'Service';
                             const duration = serviceObj?.duration ? `${serviceObj.duration} min` : '';
                             const price = serviceObj?.price ? formatCurrency(serviceObj.price, currency) : '';

                             return (
                                <div className="flex flex-col">
                                    <span>{name}</span>
                                    {(duration || price) && (
                                        <span className="text-sm text-gray-500 font-sans mt-1 flex items-center gap-2">
                                            {duration && <span>{duration}</span>}
                                            {duration && price && <span className="text-gray-300">•</span>}
                                            {price && <span className="font-medium text-gray-700">{price}</span>}
                                        </span>
                                    )}
                                </div>
                             );
                        })()
                    )}
                </div>
            )}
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
              <span className="text-gray-400 text-xs ml-1 font-normal">
                  ({Array.isArray(booking.service) 
                      ? booking.service.reduce((acc: number, s: any) => acc + (s.duration || 0), 0) 
                      : booking.service?.duration} min)
              </span>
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
            <StaffSelect 
                staff={formattedStaffList}
                value={booking.staff?.id || ''}
                onSelect={(value) => onStaffChange(value)}
                placeholder="-- Select Staff --"
                className="w-full"
            />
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
            <span className="text-sm font-medium text-gray-500">Status:</span>
            <BookingStatusSelector 
                bookingId={booking.id} 
                currentStatus={booking.status} 
                onStatusChange={onStatusChange}
            />
            {booking.status === 'pending' && (
                <Button 
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={() => onStatusChange('confirmed')}
                >
                    Confirm
                </Button>
            )}
            {booking.status === 'confirmed' && (
                <CheckInButton bookingId={booking.id} currentStatus={booking.status} />
            )}
          </div>
          <div className="flex gap-2 w-full sm:w-auto justify-end">
            <Button 
                className="bg-ivy-primary hover:bg-ivy-primary/90 text-white"
                onClick={onGoToPOS}
            >
                <CreditCard className="w-4 h-4 mr-2" /> Pay
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
