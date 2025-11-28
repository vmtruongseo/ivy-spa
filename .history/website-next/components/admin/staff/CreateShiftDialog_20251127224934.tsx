'use client'

import { useState, useActionState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { createRoster } from "@/app/(webapp)/webapp/(general)/staff/actions";
import { toast } from "sonner";

interface CreateShiftDialogProps {
  staffId: string;
  locationId: string;
}

const initialState = {
  message: '',
  success: false,
};

export function CreateShiftDialog({ staffId, locationId }: CreateShiftDialogProps) {
  const [open, setOpen] = useState(false);
  // @ts-ignore - useActionState types can be tricky with server actions
  const [state, formAction] = useActionState(createRoster, initialState);

  // Close dialog on success
  if (state?.success && open) {
    setOpen(false);
    toast.success('Shift assigned successfully');
    // Reset state logic would go here if needed, but simple close is fine
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus size={16} className="mr-2" /> Assign Shift
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign New Shift</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="staffId" value={staffId} />
          <input type="hidden" name="locationId" value={locationId} />
          
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input type="date" id="date" name="date" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="shift">Shift</Label>
            <Select name="shift" required>
              <SelectTrigger>
                <SelectValue placeholder="Select shift" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="morning">Morning (8:00 - 12:00)</SelectItem>
                <SelectItem value="afternoon">Afternoon (13:00 - 17:00)</SelectItem>
                <SelectItem value="evening">Evening (17:00 - 21:00)</SelectItem>
                <SelectItem value="full_day">Full Day</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Assign Shift</Button>
          </div>
          {state?.message && !state.success && (
            <p className="text-sm text-red-500">{state.message}</p>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
