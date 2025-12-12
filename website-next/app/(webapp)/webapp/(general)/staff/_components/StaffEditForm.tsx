'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { updateStaffMember } from "@/actions/staff"; // Need to create/update this
import { Loader2, ArrowLeft } from "lucide-react";


interface StaffEditFormProps {
  staff: any;
  availableRoles: any[];
}

export default function StaffEditForm({ staff, availableRoles }: StaffEditFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  
  // Helper to get localized string
  const getLoc = (val: any) => (typeof val === 'string' ? val : val?.vi || val?.en || '');

  const [formData, setFormData] = useState({
    name: getLoc(staff.name),
    title: getLoc(staff.title),
    email: staff.email || '',
    phone: staff.phone || '',
    department: staff.department || 'general',
    group: staff.group || 'staff',
    isHighlight: staff.isHighlight || false,
    roles: staff.roles?.map((r: any) => (typeof r === 'string' ? r : r.id)) || [],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSwitchChange = (checked: boolean) => {
    setFormData({ ...formData, isHighlight: checked });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const result = await updateStaffMember(staff.id, formData);
        if (result.success) {
          toast.success("Staff member updated successfully");
          router.push('/webapp/staff');
          router.refresh();
        } else {
          toast.error("Failed to update staff member");
        }
      } catch (error) {
        toast.error("An error occurred");
      }
    });
  };

  const roleOptions = availableRoles.map(r => ({ label: r.name, value: r.id }));

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Job Title</Label>
              <Input id="title" name="title" value={formData.title} onChange={handleChange} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Select value={formData.department} onValueChange={(val) => handleSelectChange('department', val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="management">Management</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="group">Display Group</Label>
              <Select value={formData.group} onValueChange={(val) => handleSelectChange('group', val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="founder">Founder</SelectItem>
                  <SelectItem value="bod">Board of Directors (BOD)</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <Switch id="isHighlight" checked={formData.isHighlight} onCheckedChange={handleSwitchChange} />
            <Label htmlFor="isHighlight">Highlight this member (Featured)</Label>
          </div>

          {/* Note: Roles selection is simplified here. For full multi-select, use a proper component */}
          {/* <div className="space-y-2">
            <Label>Roles</Label>
            <p className="text-sm text-muted-foreground">Manage roles in CMS for now.</p>
          </div> */}

          <div className="flex justify-end gap-4 pt-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
