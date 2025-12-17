'use client'

import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';
import LexicalEditor from '@/components/editor/LexicalEditor';
import { Switch } from '@/components/ui/switch';
import { createInstruction, updateInstruction } from '@/actions/content';
import useSWR from 'swr';
import { MultiSelect } from '@/components/ui/MultiSelect';

const instructionSchema = z.object({
  title: z.string().min(1, "Title is required"),
  type: z.enum(['pre-treatment', 'post-treatment', 'general']),
  applyTo: z.enum(['global', 'category', 'service']),
  relatedServices: z.array(z.string()).optional(),
  relatedCategories: z.array(z.string()).optional(),
  content: z.any().optional(),
  active: z.boolean(),
});

type InstructionValues = z.infer<typeof instructionSchema>;

interface InstructionEditorProps {
  instruction?: any;
}

export default function InstructionEditor({ instruction }: InstructionEditorProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const fetcher = (url: string) => fetch(url).then((res) => res.json());
  const { data: servicesData } = useSWR('/api/services?limit=100', fetcher);
  const services = servicesData?.docs?.map((s: any) => ({ label: s.name?.vi || s.name, value: s.id })) || [];
  const { data: categoriesData } = useSWR('/api/categories?limit=100', fetcher);
  const categories = categoriesData?.docs?.map((c: any) => ({ label: c.name?.vi || c.name, value: c.id })) || [];

  const form = useForm<InstructionValues>({
    resolver: zodResolver(instructionSchema),
    defaultValues: {
      title: instruction?.title || '',
      type: instruction?.type || 'post-treatment',
      applyTo: instruction?.applyTo || 'global',
      relatedServices: instruction?.relatedServices?.map((s: any) => typeof s === 'string' ? s : s.id) || [],
      relatedCategories: instruction?.relatedCategories?.map((c: any) => typeof c === 'string' ? c : c.id) || [],
      content: instruction?.content || null,
      active: instruction?.active ?? true,
    },
  });

  const applyTo = form.watch('applyTo');

  async function onSubmit(data: InstructionValues) {
    setSaving(true);
    try {
      if (instruction) {
        await updateInstruction(instruction.id, data);
        toast.success('Instruction updated successfully');
      } else {
        await createInstruction(data);
        toast.success('Instruction created successfully');
        router.push('/webapp/content/instructions');
      }
      router.refresh();
    } catch (error) {
      toast.error('Failed to save instruction');
      console.error(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/webapp/content/instructions">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {instruction ? 'Edit Instruction' : 'New Instruction'}
            </h1>
            <p className="text-muted-foreground">
              {instruction ? 'Update existing instruction details' : 'Create a new instruction guide'}
            </p>
          </div>
        </div>
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          <Save className="w-4 h-4 mr-2" />
          Save
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" {...form.register('title')} placeholder="e.g., Post-Facial Care" />
                {form.formState.errors.title && (
                  <p className="text-sm text-red-500">{form.formState.errors.title.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Content</Label>
                <Controller
                  control={form.control}
                  name="content"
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
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Controller
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pre-treatment">Pre-treatment</SelectItem>
                        <SelectItem value="post-treatment">Post-treatment</SelectItem>
                        <SelectItem value="general">General</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Apply To</Label>
                <Controller
                  control={form.control}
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
                    control={form.control}
                    name="relatedCategories"
                    render={({ field }) => (
                      <MultiSelect
                        options={categories}
                        selected={field.value || []}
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
                    control={form.control}
                    name="relatedServices"
                    render={({ field }) => (
                      <MultiSelect
                        options={services}
                        selected={field.value || []}
                        onChange={field.onChange}
                        placeholder="Select services..."
                      />
                    )}
                  />
                </div>
              )}

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label className="text-base">Active</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable or disable this instruction
                  </p>
                </div>
                <Controller
                  control={form.control}
                  name="active"
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
