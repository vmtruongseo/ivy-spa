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
import { updateService } from '@/actions/catalog';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Service, Category } from '@/payload-types';
import { ArrowLeft, Save, Loader2, Eye } from 'lucide-react';
import Link from 'next/link';
import LexicalEditor from '@/components/editor/LexicalEditor';

const serviceSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().min(0),
  duration: z.coerce.number().min(0),
  category: z.string().optional(),
  description: z.string().optional(),
  classification: z.enum(['wellness', 'clinical']).optional(),
  type: z.enum(['single', 'package']),
});

type ServiceFormValues = z.infer<typeof serviceSchema>;

interface ServiceEditorProps {
  service: Service & { classification?: 'wellness' | 'clinical'; type?: 'single' | 'package' };
  categories: Category[];
}

export default function ServiceEditor({ service, categories }: ServiceEditorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Helper to handle localized fields if they come as objects
  const getInitialValue = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
  };

  const { register, control, handleSubmit, formState: { errors } } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: getInitialValue(service.name),
      price: service.price || 0,
      duration: service.duration || 60,
      category: typeof service.category === 'object' ? service.category?.id : service.category || '',
      description: getInitialValue(service.description),
      classification: service.classification || 'wellness',
      type: service.type || 'single',
    },
  });

  const onSubmit = async (data: ServiceFormValues) => {
    setIsLoading(true);
    try {
      const result = await updateService(service.id, data);
      
      if (result.success) {
        toast.success("Service updated successfully");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update service");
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
        <Link href="/webapp/services" className="flex items-center text-gray-500 hover:text-gray-900">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Services
        </Link>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.open(`/services/${service.slug || service.id}`, '_blank')}
          >
            <Eye className="mr-2 h-4 w-4" />
            Preview
          </Button>
          <Button type="submit" disabled={isLoading} className="bg-ivy-primary hover:bg-ivy-primary/90">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Service Details</CardTitle>
              <CardDescription>Basic information about the service.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Service Name</Label>
                <Input id="name" {...register("name")} />
                {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Controller
                  control={control}
                  name="description"
                  render={({ field }) => (
                    <div className="border rounded-md min-h-[200px]">
                      <LexicalEditor
                        initialValue={field.value}
                        onChange={(editorState) => {
                          field.onChange(editorState);
                        }}
                      />
                    </div>
                  )}
                />
                {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pricing & Duration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price (VND)</Label>
                  <Input id="price" type="number" {...register("price")} />
                  {errors.price && <p className="text-sm text-red-500">{errors.price.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input id="duration" type="number" {...register("duration")} />
                  {errors.duration && <p className="text-sm text-red-500">{errors.duration.message}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Categorization */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Organization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Controller
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(c => (
                          <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="classification">Classification</Label>
                <Controller
                  control={control}
                  name="classification"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="wellness">Wellness (Spa/Relax)</SelectItem>
                        <SelectItem value="clinical">Clinical (Medical)</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Controller
                  control={control}
                  name="type"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value} disabled>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single">Single Session</SelectItem>
                        <SelectItem value="package">Package</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <p className="text-xs text-gray-500">Type cannot be changed after creation.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
