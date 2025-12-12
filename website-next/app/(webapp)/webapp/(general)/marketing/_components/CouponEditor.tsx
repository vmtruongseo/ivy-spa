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
import { Switch } from '@/components/ui/switch';
import { updateCoupon } from '@/actions/marketing';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Coupon, MarketingTemplate, Media } from '@/payload-types';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';
import MediaPicker from '@/app/(webapp)/webapp/(general)/content/media/_components/MediaPicker';
import AddToHomeSlider from '@/components/admin/AddToHomeSlider';
import Image from 'next/image';

const couponSchema = z.object({
  code: z.string().min(1, "Code is required"),
  title: z.string().optional(),
  description: z.string().optional(),
  type: z.enum(['percentage', 'fixed']),
  value: z.coerce.number().min(0, "Value must be positive"),
  minOrderValue: z.coerce.number().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  usageLimit: z.coerce.number().optional(),
  isActive: z.boolean().optional(),
  template: z.string().optional(),
  image: z.any().optional(),
});

type CouponFormValues = z.infer<typeof couponSchema>;

interface CouponEditorProps {
  coupon: Coupon;
  templates: MarketingTemplate[];
}

export default function CouponEditor({ coupon, templates }: CouponEditorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const getInitialValue = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
  };

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<CouponFormValues>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: coupon.code,
      title: getInitialValue(coupon.title),
      description: getInitialValue(coupon.description),
      type: coupon.type,
      value: coupon.value,
      minOrderValue: coupon.minOrderValue || 0,
      startDate: coupon.startDate ? new Date(coupon.startDate).toISOString().split('T')[0] : '',
      endDate: coupon.endDate ? new Date(coupon.endDate).toISOString().split('T')[0] : '',
      usageLimit: coupon.usageLimit || 0,
      isActive: coupon.isActive || false,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      template: ((coupon as any).presentation?.template as MarketingTemplate)?.id || ((coupon as any).presentation?.template as string) || '',
      image: (coupon as any).image,
    },
  });

  const watchedImage = watch('image');
  const watchedTitle = watch('title');
  const watchedDescription = watch('description');

  const onSubmit = async (data: CouponFormValues) => {
    setIsLoading(true);
    try {
      const payload = {
        ...data,
        image: typeof data.image === 'object' ? data.image?.id : data.image,
        presentation: {
          template: data.template || null,
        }
      };
      const result = await updateCoupon(coupon.id, payload);
      
      if (result.success) {
        toast.success("Coupon updated successfully");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update coupon");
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
        <Link href="/webapp/marketing?tab=coupons" className="flex items-center text-gray-500 hover:text-gray-900">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Coupons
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
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Coupon details and display information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Code</Label>
                <Input id="code" {...register("code")} placeholder="e.g. SUMMER2025" />
                {errors.code && <p className="text-sm text-red-500">{errors.code.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Title (Public)</Label>
                <Input id="title" {...register("title")} placeholder="e.g. Summer Sale" />
                {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" {...register("description")} placeholder="Terms and conditions..." />
                {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Select a visual style for this coupon.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="template">Template</Label>
                <Controller
                  control={control}
                  name="template"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a template" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {templates.map((template) => (
                          <SelectItem key={template.id} value={template.id}>
                            {template.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Marketing Image</Label>
                <Controller
                  control={control}
                  name="image"
                  render={({ field }) => (
                    <MediaPicker
                      value={field.value}
                      onSelect={field.onChange}
                    />
                  )}
                />
                {watchedImage && (typeof watchedImage !== 'string' ? (watchedImage as Media).url : null) && (
                  <div className="relative w-full h-48 border rounded bg-gray-50 mt-2 overflow-hidden">
                    <Image
                      src={(watchedImage as Media).url || ''}
                      alt="Preview"
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Add to Home Slider Section */}
          <AddToHomeSlider
            title={watchedTitle || ''}
            description={watchedDescription || ''}
            image={watchedImage}
            link={`/coupons/${coupon.id}`}
            label="Get Coupon"
            disabled={false}
          />

          <Card>
            <CardHeader>
              <CardTitle>Discount Rules</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Controller
                    control={control}
                    name="type"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percentage">Percentage (%)</SelectItem>
                          <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="value">Value</Label>
                  <Input id="value" type="number" {...register("value")} />
                  {errors.value && <p className="text-sm text-red-500">{errors.value.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="minOrderValue">Minimum Order Value</Label>
                <Input id="minOrderValue" type="number" {...register("minOrderValue")} />
                {errors.minOrderValue && <p className="text-sm text-red-500">{errors.minOrderValue.message}</p>}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="isActive">Active Status</Label>
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input id="startDate" type="date" {...register("startDate")} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input id="endDate" type="date" {...register("endDate")} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="usageLimit">Usage Limit</Label>
                <Input id="usageLimit" type="number" {...register("usageLimit")} placeholder="0 for unlimited" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
