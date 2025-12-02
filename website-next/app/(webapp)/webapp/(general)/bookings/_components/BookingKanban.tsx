import React from 'react';
import { format, parseISO } from 'date-fns';
import { MapPin, Clock, User, MoreHorizontal } from 'lucide-react';
import { cn, getLocalizedName } from '@/lib/utils';
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import BookingStatusSelector from "@/modules/sales/components/POS/BookingStatusSelector";

interface Booking {
  id: string;
  startTime: string;
  endTime: string;
  service: any;
  customer: any;
  status: string;
  notes?: string;
  staff?: any;
  location?: any;
}

interface BookingKanbanProps {
  bookings: Booking[];
  onStatusChange: (id: string, status: string) => void;
  onSelectBooking: (booking: Booking) => void;
}

const COLUMNS = [
  { id: 'pending', label: 'Pending', color: 'bg-yellow-50 border-yellow-200' },
  { id: 'confirmed', label: 'Confirmed', color: 'bg-blue-50 border-blue-200' },
  { id: 'checked-in', label: 'Checked In', color: 'bg-purple-50 border-purple-200' },
  { id: 'in-progress', label: 'In Progress', color: 'bg-indigo-50 border-indigo-200' },
  { id: 'completed', label: 'Completed', color: 'bg-green-50 border-green-200' },
  { id: 'cancelled', label: 'Cancelled', color: 'bg-red-50 border-red-200' },
];

export default function BookingKanban({ bookings, onStatusChange, onSelectBooking }: BookingKanbanProps) {
  
  const getBookingsByStatus = (status: string) => {
    return bookings.filter(b => b.status === status);
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 h-[calc(100vh-14rem)]">
      {COLUMNS.map(col => (
        <div key={col.id} className="flex-shrink-0 w-80 flex flex-col bg-gray-50/50 rounded-lg border h-full">
          {/* Header */}
          <div className={cn("p-3 border-b font-medium flex justify-between items-center sticky top-0 bg-white rounded-t-lg z-10", col.color)}>
            <span>{col.label}</span>
            <span className="bg-white/50 px-2 py-0.5 rounded text-xs font-bold">
              {getBookingsByStatus(col.id).length}
            </span>
          </div>

          {/* Cards Container */}
          <div className="p-2 flex-1 overflow-y-auto space-y-3">
            {getBookingsByStatus(col.id).map(booking => (
              <div 
                key={booking.id}
                className="bg-white p-3 rounded border shadow-sm hover:shadow-md transition-all cursor-pointer group"
                onClick={() => onSelectBooking(booking)}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-mono text-[10px] text-gray-400">#{booking.id.slice(-4).toUpperCase()}</span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-6 w-6 -mr-2 -mt-2 opacity-0 group-hover:opacity-100">
                        <MoreHorizontal className="w-3 h-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onSelectBooking(booking); }}>
                        View Details
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <span className="font-bold text-xs text-gray-600">
                            {getLocalizedName(booking.customer)?.charAt(0) || 'G'}
                        </span>
                    </div>
                    <div className="overflow-hidden">
                        <div className="font-medium text-sm truncate">{getLocalizedName(booking.customer) || 'Guest'}</div>
                        <div className="text-xs text-gray-500 truncate">{booking.service?.name?.vi || booking.service?.name || 'Service'}</div>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                    <Clock className="w-3 h-3" />
                    <span>{format(parseISO(booking.startTime), 'HH:mm')} - {format(parseISO(booking.endTime), 'HH:mm')}</span>
                </div>

                {booking.staff && (
                    <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 p-1 rounded w-fit mb-2">
                        <User className="w-3 h-3" />
                        <span>{booking.staff.name}</span>
                    </div>
                )}

                {/* Quick Status Change (Optional, maybe too cluttered for Kanban card) */}
                {/* <div className="mt-2 pt-2 border-t flex justify-end">
                   <span className="text-[10px] text-gray-400">Click to view details</span>
                </div> */}
              </div>
            ))}
            {getBookingsByStatus(col.id).length === 0 && (
                <div className="text-center py-8 text-gray-400 text-xs italic">
                    No bookings
                </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
