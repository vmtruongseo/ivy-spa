'use client'

import React, { useState } from 'react';
import { Service } from '@/payload-types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { updateService } from '@/actions/catalog';
import { toast } from 'sonner';
import { Edit, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

const serviceSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().min(0, "Price must be positive"),
  duration: z.coerce.number().min(1, "Duration must be at least 1 minute"),
  // description: z.string().optional(), // RichText handling is complex, skipping for quick edit for now or treating as plain text if possible
});

type ServiceFormValues = z.infer<typeof serviceSchema>;

interface ServiceEditDialogProps {
  service: Service;
}

export default function ServiceEditDialog({ service }: ServiceEditDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const { register, handleSubmit, formState: { errors } } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: service.name,
      price: service.price,
      duration: service.duration,
    },
  });

  const onSubmit = async (data: ServiceFormValues) => {
    setIsLoading(true);
    try {
      const result = await updateService(service.id, data);
      if (result.success) {
        toast.success("Service updated successfully");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update service");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Edit className="mr-2 h-4 w-4" /> Edit Service
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Service</DialogTitle>
          <DialogDescription>
            Make changes to the service details here. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <div className="col-span-3">
                <Input
                id="name"
                {...register("name")}
                className={errors.name ? "border-red-500" : ""}
                />
                {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="price" className="text-right">
              Price
            </Label>
            <div className="col-span-3">
                <Input
                id="price"
                type="number"
                {...register("price")}
                className={errors.price ? "border-red-500" : ""}
                />
                {errors.price && <span className="text-xs text-red-500">{errors.price.message}</span>}
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="duration" className="text-right">
              Duration (min)
            </Label>
            <div className="col-span-3">
                <Input
                id="duration"
                type="number"
                {...register("duration")}
                className={errors.duration ? "border-red-500" : ""}
                />
                {errors.duration && <span className="text-xs text-red-500">{errors.duration.message}</span>}
            </div>
          </div>
        </form>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit(onSubmit)} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
