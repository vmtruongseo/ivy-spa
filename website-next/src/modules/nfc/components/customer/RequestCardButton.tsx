'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { createCardRequest } from '../../actions/requestActions'
import { CreditCard, Loader2 } from 'lucide-react'

interface RequestCardButtonProps {
  customerId: string
}

export function RequestCardButton({ customerId }: RequestCardButtonProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [type, setType] = useState<'new' | 'replacement'>('new')
  const [reason, setReason] = useState('')
  const { toast } = useToast()

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const result = await createCardRequest(customerId, type, reason)
      if (result.success) {
        toast({
          title: 'Request Sent',
          description: 'Your card request has been submitted successfully.',
        })
        setOpen(false)
        setReason('')
        setType('new')
      } else {
        toast({
          title: 'Error',
          description: result.error || 'Failed to submit request.',
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'An unexpected error occurred.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <CreditCard className="mr-2 h-4 w-4" />
          Request Physical Card
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Request Physical Card</DialogTitle>
          <DialogDescription>
            Request a new NFC card or a replacement for a lost/damaged card.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="type">Request Type</Label>
            <Select value={type} onValueChange={(v: 'new' | 'replacement') => setType(v)}>
              <SelectTrigger id="type">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">New Card</SelectItem>
                <SelectItem value="replacement">Replacement (Lost/Damaged)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="reason">Reason / Notes</Label>
            <Textarea
              id="reason"
              placeholder="Optional notes..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
