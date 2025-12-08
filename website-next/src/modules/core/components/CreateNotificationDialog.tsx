'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, Send, Users, User, Radio } from 'lucide-react';
import { createNotification } from '../actions/createNotification';
import { Checkbox } from '@/components/ui/checkbox';

const formSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  body: z.string().min(1, 'Message is required'),
  type: z.enum(['system', 'marketing', 'transactional']),
  targetType: z.enum(['broadcast', 'role', 'user']),
  targetRoles: z.array(z.string()).optional(),
  targetUsers: z.array(z.string()).optional(), // Array of User IDs
});

interface UserOption {
    id: string;
    email: string;
    name?: string;
}

interface CreateNotificationDialogProps {
    users?: UserOption[]; // Pass users for selection
}

export function CreateNotificationDialog({ users = [] }: CreateNotificationDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      body: '',
      type: 'marketing',
      targetType: 'broadcast',
      targetRoles: [],
      targetUsers: [],
    },
  });

  const targetType = form.watch('targetType');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const result = await createNotification(values);
      if (result.success) {
        toast.success('Notification sent successfully');
        setOpen(false);
        form.reset();
      } else {
        toast.error('Failed to send notification: ' + result.error);
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Send className="mr-2 h-4 w-4" />
          Send Notification
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Send Inbox Notification</DialogTitle>
          <DialogDescription>
            Send a manual notification to users' inboxes.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Notification Title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Notification content..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="marketing">Marketing</SelectItem>
                        <SelectItem value="system">System</SelectItem>
                        <SelectItem value="transactional">Transactional</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="targetType"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Target Audience</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select target" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="broadcast">All Users (Broadcast)</SelectItem>
                        <SelectItem value="role">Specific Group (Role)</SelectItem>
                        <SelectItem value="user">Specific Person (User)</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>

            {targetType === 'role' && (
              <FormField
                control={form.control}
                name="targetRoles"
                render={() => (
                  <FormItem>
                    <div className="mb-4">
                      <FormLabel className="text-base">Select Roles</FormLabel>
                      <FormDescription>
                        Select the user roles to receive this notification.
                      </FormDescription>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        {['customer', 'staff', 'manager', 'admin'].map((role) => (
                            <FormField
                                key={role}
                                control={form.control}
                                name="targetRoles"
                                render={({ field }) => {
                                    return (
                                        <FormItem
                                            key={role}
                                            className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value?.includes(role)}
                                                    onCheckedChange={(checked) => {
                                                        return checked
                                                            ? field.onChange([...(field.value || []), role])
                                                            : field.onChange(
                                                                field.value?.filter(
                                                                    (value) => value !== role
                                                                )
                                                            )
                                                    }}
                                                />
                                            </FormControl>
                                            <FormLabel className="font-normal capitalize">
                                                {role}
                                            </FormLabel>
                                        </FormItem>
                                    )
                                }}
                            />
                        ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {targetType === 'user' && (
                <FormField
                control={form.control}
                name="targetUsers"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Select User</FormLabel>
                    <Select 
                        onValueChange={(val) => field.onChange([val])} 
                        // Simple single select for now, can be multi-select
                    >
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a user" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {users.map(u => (
                                <SelectItem key={u.id} value={u.id}>
                                    {u.name || u.email} ({u.email})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormDescription>
                        Select a specific user to send to.
                    </FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
                />
            )}

            <DialogFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send Now
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
