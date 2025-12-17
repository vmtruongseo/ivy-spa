'use client'

import React, { useState } from 'react';
import { Booking } from '@/payload-types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { updateBooking } from '@/actions/booking';
import { toast } from 'sonner';
import { Edit, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

const bookingSchema = z.object({
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  notes: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

interface BookingEditDialogProps {
  booking: Booking;
}

export default function BookingEditDialog({ booking }: BookingEditDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Helper to format date for datetime-local input (YYYY-MM-DDTHH:mm)
  const formatDateForInput = (dateString: string) => {
    if (!dateString) return '';
    return format(new Date(dateString), "yyyy-MM-dd'T'HH:mm");
  };

  const { register, handleSubmit, formState: { errors } } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      startTime: formatDateForInput(booking.startTime),
      endTime: formatDateForInput(booking.endTime),
      notes: booking.clientNote || '',
    },
  });

  const onSubmit = async (data: BookingFormValues) => {
    setIsLoading(true);
    try {
      // Convert local time back to ISO string if needed, but Payload usually handles ISO strings.
      // datetime-local returns "yyyy-MM-ddTHH:mm".
      // We might need to ensure it's treated as the correct timezone or just pass it as is if Payload expects ISO.
      // Usually new Date(data.startTime).toISOString() is safer.
      
      const payloadData = {
        startTime: new Date(data.startTime).toISOString(),
        endTime: new Date(data.endTime).toISOString(),
        clientNote: data.notes,
      };

      const result = await updateBooking(booking.id, payloadData);
      if (result.success) {
        toast.success("Booking updated successfully");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update booking");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit className="mr-2 h-4 w-4" /> Edit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Booking</DialogTitle>
          <DialogDescription>
            Update booking time and notes.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="startTime" className="text-right">
              Start Time
            </Label>
            <div className="col-span-3">
                <Input
                id="startTime"
                type="datetime-local"
                {...register("startTime")}
                className={errors.startTime ? "border-red-500" : ""}
                />
                {errors.startTime && <span className="text-xs text-red-500">{errors.startTime.message}</span>}
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="endTime" className="text-right">
              End Time
            </Label>
            <div className="col-span-3">
                <Input
                id="endTime"
                type="datetime-local"
                {...register("endTime")}
                className={errors.endTime ? "border-red-500" : ""}
                />
                {errors.endTime && <span className="text-xs text-red-500">{errors.endTime.message}</span>}
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="notes" className="text-right">
              Notes
            </Label>
            <div className="col-span-3">
                <Textarea
                id="notes"
                {...register("notes")}
                />
            </div>
          </div>
        </form>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit(onSubmit)} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
