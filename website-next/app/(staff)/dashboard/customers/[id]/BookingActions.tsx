import React from 'react';
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Eye, CalendarX, CheckCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface BookingActionsProps {
  bookingId: string;
  status: string;
  customerName: string;
}

export function BookingActions({ bookingId, status, customerName }: BookingActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem>
          <Eye className="mr-2 h-4 w-4" />
          View Details
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {status !== 'cancelled' && (
            <DropdownMenuItem className="text-red-600">
            <CalendarX className="mr-2 h-4 w-4" />
            Cancel Booking
            </DropdownMenuItem>
        )}
        {status === 'pending' && (
            <DropdownMenuItem className="text-green-600">
            <CheckCircle className="mr-2 h-4 w-4" />
            Confirm Booking
            </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
