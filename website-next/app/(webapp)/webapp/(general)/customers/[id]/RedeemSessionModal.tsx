"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface RedeemSessionModalProps {
  courseId: string;
  courseTitle: string;
  remainingSessions: number;
  isUnlimited: boolean;
  trigger?: React.ReactNode;
}

export function RedeemSessionModal({ 
  courseId, 
  courseTitle, 
  remainingSessions, 
  isUnlimited,
  trigger 
}: RedeemSessionModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState("");
  const router = useRouter();

  const handleRedeem = async () => {
    if (!isUnlimited && remainingSessions <= 0) {
      toast.error("No sessions remaining!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/treatment-courses/${courseId}/redeem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: new Date().toISOString(),
          notes: notes || "Walk-in redemption",
        }),
      });

      if (!res.ok) throw new Error("Failed to redeem session");

      toast.success("Session redeemed successfully!");
      setOpen(false);
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Error redeeming session");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || <Button>Redeem Session</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Redeem Session</DialogTitle>
          <DialogDescription>
            Use 1 session from <strong>{courseTitle}</strong>.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Remaining</Label>
            <div className="col-span-3 font-bold text-ivy-primary">
              {isUnlimited ? "Unlimited" : remainingSessions}
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="notes" className="text-right">
              Notes
            </Label>
            <Input
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="col-span-3"
              placeholder="Optional notes..."
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleRedeem} disabled={loading}>
            {loading ? "Processing..." : "Confirm Redeem"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
