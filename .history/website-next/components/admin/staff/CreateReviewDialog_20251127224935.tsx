'use client'

import { useState, useActionState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { createReview } from "@/app/(webapp)/webapp/(general)/staff/actions";
import { toast } from "sonner";

interface CreateReviewDialogProps {
  staffId: string;
}

const initialState = {
  message: '',
  success: false,
};

export function CreateReviewDialog({ staffId }: CreateReviewDialogProps) {
  const [open, setOpen] = useState(false);
  // @ts-ignore
  const [state, formAction] = useActionState(createReview, initialState);

  if (state?.success && open) {
    setOpen(false);
    toast.success('Review created successfully');
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Plus size={16} className="mr-2" /> New Review
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New Performance Review</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="staffId" value={staffId} />
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="period">Period</Label>
              <Select name="period" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Q1 2024">Q1 2024</SelectItem>
                  <SelectItem value="Q2 2024">Q2 2024</SelectItem>
                  <SelectItem value="Q3 2024">Q3 2024</SelectItem>
                  <SelectItem value="Q4 2024">Q4 2024</SelectItem>
                  <SelectItem value="Annual 2024">Annual 2024</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reviewDate">Review Date</Label>
              <Input type="date" id="reviewDate" name="reviewDate" required defaultValue={new Date().toISOString().split('T')[0]} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="overallScore">Overall Score (0-5)</Label>
            <Input type="number" id="overallScore" name="overallScore" min="0" max="5" step="0.1" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="strengths">Strengths</Label>
            <Textarea id="strengths" name="strengths" placeholder="Key strengths..." required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="improvements">Areas for Improvement</Label>
            <Textarea id="improvements" name="improvements" placeholder="Areas to improve..." required />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Submit Review</Button>
          </div>
          {state?.message && !state.success && (
            <p className="text-sm text-red-500">{state.message}</p>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
