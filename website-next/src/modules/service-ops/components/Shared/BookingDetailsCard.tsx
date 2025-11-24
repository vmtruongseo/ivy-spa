'use client';

import React from 'react';
import { format, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Phone, Mail, MessageCircle, Calendar as CalendarIcon, User, Clock } from 'lucide-react';
import { Button } from "@/components/ui/button";
import BookingStatusSelector from "@/modules/sales/components/POS/BookingStatusSelector";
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
  if (!booking) return null;

  return (
    <div className="grid gap-8 py-6 bg-white">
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
            <p className="text-xs text-gray-500 mb-2">Assigned Staff</p>
            <select 
                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-ivy-primary/20 focus:border-ivy-primary outline-none transition-all"
                value={booking.staff?.id || ''}
                onChange={(e) => onStaffChange(e.target.value)}
            >
                <option value="">-- Select Staff --</option>
                {staffList.map((staff: any) => (
                    <option key={staff.id} value={staff.id}>
                        {staff.name} ({staff.role})
                    </option>
                ))}
            </select>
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

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex gap-2 w-full sm:w-auto flex-1">
            {booking.status === 'pending' && (
              <>
                <Button 
                  variant="outline" 
                  onClick={() => onStatusChange('cancelled')}
                  className="flex-1 text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 hover:text-red-700"
                >
                  Cancel
                </Button>
                <Button 
                  className="bg-ivy-primary hover:bg-ivy-primary/90 text-white flex-1"
                  onClick={() => onStatusChange('confirmed')}
                >
                  Confirm
                </Button>
              </>
            )}
            {booking.status === 'confirmed' && (
              <>
                <Button 
                  variant="outline" 
                  onClick={() => onStatusChange('cancelled')}
                  className="flex-1 text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 hover:text-red-700"
                >
                  Cancel
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => onStatusChange('no-show')}
                  className="flex-1 text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700"
                >
                  No Show
                </Button>
              </>
            )}
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button onClick={onGoToPOS}>
              Go to POS
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
