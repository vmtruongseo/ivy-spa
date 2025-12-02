import React from 'react';
import { format, parseISO } from 'date-fns';
import { MapPin, Clock, User, MoreHorizontal, AlertCircle } from 'lucide-react';
import { cn, getLocalizedName } from '@/lib/utils';
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

interface Staff {
    id: string;
    name: string;
    role?: string;
}

interface BookingStaffViewProps {
  bookings: Booking[];
  staffList: Staff[];
  onSelectBooking: (booking: Booking) => void;
}

export default function BookingStaffView({ bookings, staffList, onSelectBooking }: BookingStaffViewProps) {
  
  // Group bookings by staff ID
  const bookingsByStaff = React.useMemo(() => {
    const groups: Record<string, Booking[]> = {};
    
    // Initialize groups for all staff
    staffList.forEach(staff => {
        groups[staff.id] = [];
    });
    groups['unassigned'] = [];

    bookings.forEach(booking => {
        const staffId = booking.staff?.id || (typeof booking.staff === 'string' ? booking.staff : 'unassigned');
        if (groups[staffId]) {
            groups[staffId].push(booking);
        } else {
            // Handle case where staff might be deleted or not in list
            groups['unassigned'].push(booking);
        }
    });

    return groups;
  }, [bookings, staffList]);

  const getStatusColor = (status: string) => {
    switch (status) {
        case 'confirmed': return 'bg-blue-100 text-blue-800 border-blue-200';
        case 'completed': return 'bg-green-100 text-green-800 border-green-200';
        case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
        case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'checked-in': return 'bg-purple-100 text-purple-800 border-purple-200';
        case 'in-progress': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
        default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 h-[calc(100vh-14rem)]">
      {/* Unassigned Column */}
      <div className="flex-shrink-0 w-80 flex flex-col bg-gray-50/50 rounded-lg border h-full border-dashed border-gray-300">
        <div className="p-3 border-b font-medium flex justify-between items-center sticky top-0 bg-gray-50 rounded-t-lg z-10">
            <div className="flex items-center gap-2 text-gray-600">
                <AlertCircle className="w-4 h-4" />
                <span>Unassigned</span>
            </div>
            <span className="bg-gray-200 px-2 py-0.5 rounded text-xs font-bold">
                {bookingsByStaff['unassigned'].length}
            </span>
        </div>
        <div className="p-2 flex-1 overflow-y-auto space-y-3">
            {bookingsByStaff['unassigned'].map(booking => (
                <BookingCard key={booking.id} booking={booking} onSelect={onSelectBooking} getStatusColor={getStatusColor} />
            ))}
             {bookingsByStaff['unassigned'].length === 0 && (
                <div className="text-center py-8 text-gray-400 text-xs italic">
                    No unassigned bookings
                </div>
            )}
        </div>
      </div>

      {/* Staff Columns */}
      {staffList.map(staff => (
        <div key={staff.id} className="flex-shrink-0 w-80 flex flex-col bg-white rounded-lg border h-full shadow-sm">
          <div className="p-3 border-b font-medium flex justify-between items-center sticky top-0 bg-white rounded-t-lg z-10">
            <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary text-xs font-bold">
                    {staff.name.charAt(0)}
                </div>
                <span className="truncate max-w-[150px]" title={staff.name}>{staff.name}</span>
            </div>
            <span className="bg-gray-100 px-2 py-0.5 rounded text-xs font-bold">
              {bookingsByStaff[staff.id]?.length || 0}
            </span>
          </div>

          <div className="p-2 flex-1 overflow-y-auto space-y-3 bg-gray-50/30">
            {bookingsByStaff[staff.id]?.map(booking => (
              <BookingCard key={booking.id} booking={booking} onSelect={onSelectBooking} getStatusColor={getStatusColor} />
            ))}
            {(!bookingsByStaff[staff.id] || bookingsByStaff[staff.id].length === 0) && (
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

function BookingCard({ booking, onSelect, getStatusColor }: { booking: Booking, onSelect: (b: Booking) => void, getStatusColor: (s: string) => string }) {
    return (
        <div 
            className="bg-white p-3 rounded border shadow-sm hover:shadow-md transition-all cursor-pointer group relative"
            onClick={() => onSelect(booking)}
        >
            <div className="flex justify-between items-start mb-2">
                <span className={cn("text-[10px] px-1.5 py-0.5 rounded border uppercase font-semibold", getStatusColor(booking.status))}>
                    {booking.status}
                </span>
                <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6 -mr-2 -mt-2 opacity-0 group-hover:opacity-100">
                    <MoreHorizontal className="w-3 h-3" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onSelect(booking); }}>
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

            <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                <span>{format(parseISO(booking.startTime), 'HH:mm')} - {format(parseISO(booking.endTime), 'HH:mm')}</span>
            </div>
        </div>
    )
}
