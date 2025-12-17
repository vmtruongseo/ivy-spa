'use client';

import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Loader2, Save, ArrowLeft } from 'lucide-react';
import LexicalEditor from '@/components/editor/LexicalEditor';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { createNotificationTemplate, updateNotificationTemplate } from '../../../../../../../actions/notification-templates';
import useSWR from 'swr';
import { MultiSelect } from '@/components/ui/MultiSelect';

interface NotificationTemplateEditorProps {
  initialData?: any;
  mode: 'create' | 'edit';
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const TRIGGER_EVENTS = [
  { value: 'booking-confirmation', label: 'Booking Confirmation' },
  { value: 'booking-reminder-24h', label: 'Reminder (24h before)' },
  { value: 'booking-reminder-3h', label: 'Reminder (3h before)' },
  { value: 'booking-completed', label: 'Booking Completed (Aftercare)' },
  { value: 'review-request', label: 'Review Request' },
  { value: 'booking-cancelled', label: 'Booking Cancelled' },
  { value: 'booking-rescheduled', label: 'Booking Rescheduled' },
  { value: 'birthday', label: 'Birthday' },
  { value: 'manual', label: 'Manual Trigger' },
];

const CHANNELS = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
  { value: 'push', label: 'Push Notification' },
  { value: 'zalo', label: 'Zalo' },
];

export default function NotificationTemplateEditor({ initialData, mode }: NotificationTemplateEditorProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  const { control, register, handleSubmit, watch, setValue } = useForm({
    defaultValues: initialData || {
      name: '',
      triggerEvent: 'manual',
      applyTo: 'global',
      relatedServices: [],
      relatedCategories: [],
      channels: ['email'],
      active: true,
      email: { subject: '', content: null },
      sms: { content: '' },
      push: { title: '', content: '' },
      zalo: { content: '' },
    },
  });

  const selectedChannels = watch('channels') || [];
  const applyTo = watch('applyTo');

  const { data: servicesData } = useSWR('/api/services?limit=100', fetcher);
  const services = servicesData?.docs?.map((s: any) => ({ label: s.name?.vi || s.name, value: s.id })) || [];

  const { data: categoriesData } = useSWR('/api/categories?limit=100', fetcher);
  const categories = categoriesData?.docs?.map((c: any) => ({ label: c.name?.vi || c.name, value: c.id })) || [];

  async function onSubmit(data: any) {
    setSaving(true);
    try {
      if (mode === 'create') {
        await createNotificationTemplate(data);
        toast.success('Template created successfully');
      } else {
        await updateNotificationTemplate(initialData.id, data);
        toast.success('Template updated successfully');
      }
      router.push('/webapp/settings/notifications');
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error('Failed to save template');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={mode === 'create' ? 'New Notification Template' : 'Edit Template'}
        description={mode === 'create' ? 'Create a new notification template' : `Editing template: ${initialData?.name}`}
        backHref="/webapp/settings/notifications"
      >
        <Button onClick={handleSubmit(onSubmit)} disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
          Save Template
        </Button>
      </PageHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: General Settings */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Template Name</Label>
                  <Input {...register('name', { required: true })} placeholder="e.g., Welcome Email" />
                </div>

                <div className="space-y-2">
                  <Label>Trigger Event</Label>
                  <Controller
                    control={control}
                    name="triggerEvent"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select trigger" />
                        </SelectTrigger>
                        <SelectContent>
                          {TRIGGER_EVENTS.map((event) => (
                            <SelectItem key={event.value} value={event.value}>
                              {event.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Apply To</Label>
                  <Controller
                    control={control}
                    name="applyTo"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select scope" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="global">Global (All Services)</SelectItem>
                          <SelectItem value="category">Specific Categories</SelectItem>
                          <SelectItem value="service">Specific Services</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                {applyTo === 'category' && (
                  <div className="space-y-2">
                    <Label>Select Categories</Label>
                    <Controller
                      control={control}
                      name="relatedCategories"
                      render={({ field }) => (
                        <MultiSelect
                          options={categories}
                          selected={field.value}
                          onChange={field.onChange}
                          placeholder="Select categories..."
                        />
                      )}
                    />
                  </div>
                )}

                {applyTo === 'service' && (
                  <div className="space-y-2">
                    <Label>Select Services</Label>
                    <Controller
                      control={control}
                      name="relatedServices"
                      render={({ field }) => (
                        <MultiSelect
                          options={services}
                          selected={field.value}
                          onChange={field.onChange}
                          placeholder="Select services..."
                        />
                      )}
                    />
                  </div>
                )}


                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <Label className="text-base">Active</Label>
                    <p className="text-xs text-muted-foreground">Enable this template</p>
                  </div>
                  <Controller
                    control={control}
                    name="active"
                    render={({ field }) => (
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                </div>

                <div className="space-y-3">
                  <Label>Channels</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {CHANNELS.map((channel) => (
                      <div key={channel.value} className="flex items-center space-x-2 border p-2 rounded-md">
                        <Controller
                          control={control}
                          name="channels"
                          render={({ field }) => {
                            return (
                              <Checkbox
                                checked={field.value?.includes(channel.value)}
                                onCheckedChange={(checked) => {
                                  const current = field.value || [];
                                  if (checked) {
                                    field.onChange([...current, channel.value]);
                                  } else {
                                    field.onChange(current.filter((v: string) => v !== channel.value));
                                  }
                                }}
                              />
                            );
                          }}
                        />
                        <Label className="text-sm font-normal cursor-pointer">{channel.label}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Content Editors */}
          <div className="lg:col-span-2">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full justify-start overflow-x-auto">
                <TabsTrigger value="general">General</TabsTrigger>
                {selectedChannels.includes('email') && <TabsTrigger value="email">Email Content</TabsTrigger>}
                {selectedChannels.includes('sms') && <TabsTrigger value="sms">SMS Content</TabsTrigger>}
                {selectedChannels.includes('push') && <TabsTrigger value="push">Push Content</TabsTrigger>}
                {selectedChannels.includes('zalo') && <TabsTrigger value="zalo">Zalo Content</TabsTrigger>}
              </TabsList>

              <TabsContent value="general" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Template Overview</CardTitle>
                    <CardDescription>Select a channel tab above to edit content.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-muted-foreground">
                      <p>Configure the content for each selected channel.</p>
                      <ul className="list-disc list-inside mt-2 space-y-1">
                        <li><strong>Email:</strong> Rich text editor with subject line.</li>
                        <li><strong>SMS:</strong> Plain text, limited characters.</li>
                        <li><strong>Push:</strong> Title and body text.</li>
                        <li><strong>Zalo:</strong> ZNS template ID or text.</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Email Editor */}
              <TabsContent value="email" className="mt-4 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Email Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Email Subject</Label>
                      <Input {...register('email.subject')} placeholder="Subject line..." />
                    </div>
                    <div className="space-y-2">
                      <Label>Email Body</Label>
                      <Controller
                        control={control}
                        name="email.content"
                        render={({ field }) => (
                          <LexicalEditor
                            initialValue={field.value}
                            onChange={(editorState: any) => {
                              field.onChange(editorState.toJSON());
                            }}
                          />
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* SMS Editor */}
              <TabsContent value="sms" className="mt-4 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>SMS Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>SMS Content</Label>
                      <Input {...register('sms.content')} placeholder="SMS message..." />
                      <p className="text-xs text-muted-foreground">Keep it short (under 160 chars recommended).</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Push Editor */}
              <TabsContent value="push" className="mt-4 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Push Notification Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Notification Title</Label>
                      <Input {...register('push.title')} placeholder="Notification title..." />
                    </div>
                    <div className="space-y-2">
                      <Label>Notification Body</Label>
                      <Input {...register('push.content')} placeholder="Notification body..." />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Zalo Editor */}
              <TabsContent value="zalo" className="mt-4 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Zalo Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Zalo Content / Template ID</Label>
                      <Input {...register('zalo.content')} placeholder="Message or Template ID..." />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

            </Tabs>
          </div>
        </div>
      </form>
    </div>
  );
}
