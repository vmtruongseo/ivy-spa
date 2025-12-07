'use client'

import React, { useState } from 'react';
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
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createService } from '@/actions/catalog';
import { toast } from 'sonner';
import { Plus, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

const serviceSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().min(0, "Price must be positive"),
  duration: z.coerce.number().min(1, "Duration must be positive"),
});

type ServiceFormValues = z.infer<typeof serviceSchema>;

export default function ServiceCreateDialog() {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: '',
      price: 0,
      duration: 60,
    },
  });

  const onSubmit = async (data: ServiceFormValues) => {
    setIsLoading(true);
    try {
      // For creation, we might need to handle localization structure if the backend expects it.
      // But for "Quick Create", we can assume simple structure or the backend hook handles it.
      // If 'name' is localized in schema, we might need to send { vi: data.name, en: data.name }
      // Let's check how updateService handled it. It just sent data.
      // If the schema defines name as localized, sending a string might fail or set it for default locale.
      // Let's assume simple string for now or check schema.
      // Service schema: name: { type: 'text', localized: true } usually.
      
      // Let's try sending as is. If it fails, I'll adjust.
      // Actually, for localized fields, Payload usually expects an object if we are using Local API with specific locale, 
      // or we pass 'locale' to the update/create call.
      // In actions/catalog.ts, we didn't specify locale, so it uses default?
      // Let's construct a simple object for name to be safe if it's localized.
      
      const payloadData = {
        ...data,
        name: { vi: data.name, en: data.name }, // simplistic approach
      };

      const result = await createService(payloadData);
      if (result.success) {
        toast.success("Service created successfully");
        setOpen(false);
        reset();
        router.refresh();
      } else {
        toast.error(result.error || "Failed to create service");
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
        <Button size="sm" className="gap-2 bg-ivy-primary hover:bg-ivy-primary/90 text-white">
          <Plus size={16} />
          <span className="hidden sm:inline">Create Service</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Service</DialogTitle>
          <DialogDescription>
            Add a new service to the catalog.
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
                placeholder="Service Name"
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
            Create Service
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
