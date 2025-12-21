'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { updateStaff } from '../../actions';
import { Pencil } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface StaffEditDialogProps {
    staff: any;
}

export function StaffEditDialog({ staff }: StaffEditDialogProps) {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    // Handle name whether it's string or localized object
    const initialName = typeof staff.name === 'string' ? staff.name : (staff.name?.vi || staff.name?.en || '');

    async function handleSubmit(formData: FormData) {
        setIsLoading(true);
        try {
            const res = await updateStaff(staff.id, formData);
            if (res.success) {
                toast.success(res.message);
                setOpen(false);
                router.refresh();
            } else {
                toast.error(res.message);
            }
        } catch (error) {
            toast.error('An error occurred');
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit Profile
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Edit Staff Profile</DialogTitle>
                    <DialogDescription>
                        Make changes to the staff member's public profile here.
                    </DialogDescription>
                </DialogHeader>
                <form action={handleSubmit} className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" name="name" defaultValue={initialName} required />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="title">Title / Role</Label>
                        <Input id="title" name="title" defaultValue={staff.title || ''} placeholder="e.g. Master Stylist" />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input id="phone" name="phone" defaultValue={staff.phone || ''} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="experience">Experience</Label>
                        <Input id="experience" name="experience" defaultValue={staff.experience || ''} placeholder="e.g. 5 Years" />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="bio">Bio</Label>
                        <Textarea id="bio" name="bio" defaultValue={staff.bio || ''} placeholder="Short biography..." />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Saving...' : 'Save changes'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
