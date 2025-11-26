"use client";

import { useState } from "react";
import { 
  MoreHorizontal, 
  Eye, 
  Edit, 
  XCircle, 
  CheckCircle, 
  PlayCircle, 
  MessageSquare,
  Receipt
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface BookingActionsProps {
  bookingId: string;
  status: string;
  customerName: string;
}

export function BookingActions({ bookingId, status, customerName }: BookingActionsProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleStatusUpdate = async (newStatus: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) throw new Error("Failed to update booking status");

      toast.success(`Booking status updated to ${newStatus}`);
      router.refresh();
    } catch (error) {
      toast.error("Error updating booking status");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 bg-white">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => router.push(`/dashboard/bookings/${bookingId}`)}>
          <Eye className="mr-2 h-4 w-4" />
          View Details
        </DropdownMenuItem>
        
        {(status === 'pending' || status === 'confirmed') && (
          <DropdownMenuItem onClick={() => router.push(`/dashboard/bookings/${bookingId}/edit`)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Booking
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        {status === 'pending' && (
          <DropdownMenuItem onClick={() => handleStatusUpdate('confirmed')}>
            <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
            Confirm Booking
          </DropdownMenuItem>
        )}

        {status === 'confirmed' && (
          <DropdownMenuItem onClick={() => handleStatusUpdate('checked-in')}>
            <PlayCircle className="mr-2 h-4 w-4 text-blue-600" />
            Check In
          </DropdownMenuItem>
        )}

        {(status === 'pending' || status === 'confirmed') && (
          <DropdownMenuItem onClick={() => handleStatusUpdate('cancelled')} className="text-red-600">
            <XCircle className="mr-2 h-4 w-4" />
            Cancel Booking
          </DropdownMenuItem>
        )}
        
        {status === 'completed' && (
             <DropdownMenuItem onClick={() => router.push(`/dashboard/pos?bookingId=${bookingId}`)}>
                <Receipt className="mr-2 h-4 w-4" />
                Create Invoice
             </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
