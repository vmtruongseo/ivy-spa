'use client'

import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { updateConsentForm } from '@/actions/operations';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { ConsentForm } from '@/payload-types';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';

const consentFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  mediaConsentScope: z.enum(['none', 'internal', 'marketing']),
  // content: z.any(), // RichText
});

type ConsentFormValues = z.infer<typeof consentFormSchema>;

interface ConsentFormEditorProps {
  consentForm: ConsentForm;
}

export default function ConsentFormEditor({ consentForm }: ConsentFormEditorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const getInitialValue = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
  };

  const { register, control, handleSubmit, formState: { errors } } = useForm<ConsentFormValues>({
    resolver: zodResolver(consentFormSchema),
    defaultValues: {
      title: getInitialValue(consentForm.title),
      description: getInitialValue(consentForm.description),
      mediaConsentScope: consentForm.mediaConsentScope || 'none',
    },
  });

  const onSubmit = async (data: ConsentFormValues) => {
    setIsLoading(true);
    try {
      const result = await updateConsentForm(consentForm.id, data);
      
      if (result.success) {
        toast.success("Consent Form updated successfully");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update consent form");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex items-center justify-between">
        <Link href="/webapp/operations?tab=consent-forms" className="flex items-center text-gray-500 hover:text-gray-900">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Consent Forms
        </Link>
        <Button type="submit" disabled={isLoading} className="bg-ivy-primary hover:bg-ivy-primary/90">
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Form Details</CardTitle>
              <CardDescription>General information about the consent form.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" {...register("title")} />
                {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" {...register("description")} />
                {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
              </div>

              <div className="p-4 bg-yellow-50 text-yellow-800 rounded-md text-sm">
                Note: Rich Text Content and Intake Fields are currently managed in the CMS.
                <a href={`/admin/collections/consent-forms/${consentForm.id}`} target="_blank" className="underline ml-1">Open CMS</a>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="mediaConsentScope">Media Consent Scope</Label>
                <Controller
                  control={control}
                  name="mediaConsentScope"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select scope" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Consent (Medical Only)</SelectItem>
                        <SelectItem value="internal">Internal Use Only</SelectItem>
                        <SelectItem value="marketing">Marketing & Public Use</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <p className="text-xs text-gray-500">Defines the default level of media usage consent.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
