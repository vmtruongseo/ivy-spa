'use client'

import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from "@/components/ui/checkbox";
import AddToHomeSlider from '@/components/admin/AddToHomeSlider';
import MediaPicker from '@/app/(webapp)/webapp/(general)/content/media/_components/MediaPicker';
import Image from "next/image";
import { Media } from "@/payload-types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Trash, Plus, Check, ChevronsUpDown } from 'lucide-react';
import { createPackage, updatePackage } from '@/actions/service-ops';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Service, Product, Category } from '@/payload-types';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import LexicalEditor from '@/components/editor/LexicalEditor';

// Schema definition
const packageSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().min(0),
  originalPrice: z.coerce.number().optional(),
  description: z.string().optional(),
  validityDays: z.coerce.number().min(1),
  isOutcomeBased: z.boolean(),
  image: z.any().optional(), // Add image field
  items: z.array(z.object({
    type: z.enum(['service', 'product']),
    id: z.string().min(1, "Item is required"),
    quantity: z.coerce.number().min(1),
  })).min(1, "At least one item is required"),
});

type PackageFormValues = z.infer<typeof packageSchema>;

interface PackageBuilderProps {
  services: Service[];
  products: Product[];
  categories: Category[];
  initialData?: any;
  isEditing?: boolean;
}

export default function PackageBuilder({ services, products, categories, initialData, isEditing = false }: PackageBuilderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [openComboboxes, setOpenComboboxes] = useState<{ [key: number]: boolean }>({});
  const router = useRouter();

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
    defaultValues: initialData ? {
      name: typeof initialData.name === 'object' ? (initialData.name.en || initialData.name.vi || '') : initialData.name,
      price: initialData.price,
      originalPrice: initialData.originalPrice,
      description: typeof initialData.description === 'object' ? (initialData.description.en || initialData.description.vi || '') : initialData.description,
      validityDays: initialData.validityDays,
      isOutcomeBased: initialData.isOutcomeBased,
      image: initialData.image,
      items: initialData.items?.map((item: any) => ({
        type: item.item.relationTo === 'services' ? 'service' : 'product',
        id: typeof item.item.value === 'object' ? item.item.value.id : item.item.value,
        quantity: item.quantity
      })) || [{ type: 'service', id: '', quantity: 1 }],
    } : {
      name: '',
      price: 0,
      validityDays: 365,
      isOutcomeBased: false,
      items: [{ type: 'service', id: '', quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  // Auto-calculate original price
  const watchedItems = useWatch({
    control,
    name: "items",
  });

  const watchedImage = useWatch({
    control,
    name: "image",
  });

  const watchedName = useWatch({
    control,
    name: "name",
  });

  const watchedDescription = useWatch({
    control,
    name: "description",
  });

  useEffect(() => {
    const total = watchedItems.reduce((sum, item) => {
      if (!item.id) return sum;
      const dbItem = item.type === 'service' 
        ? services.find(s => s.id === item.id)
        : products.find(p => p.id === item.id);
      
      return sum + ((dbItem?.price || 0) * (item.quantity || 0));
    }, 0);

    // Only update if the calculated total is different to avoid loops, 
    // though setValue shouldn't trigger this effect if we don't depend on originalPrice
    setValue('originalPrice', total);
  }, [watchedItems, services, products, setValue]);

  const onSubmit = async (data: PackageFormValues) => {
    setIsLoading(true);
    try {
      // Transform data for Payload
      const payloadData = {
        name: { vi: data.name, en: data.name }, // Simple localization
        description: { vi: data.description, en: data.description },
        price: data.price,
        originalPrice: data.originalPrice,
        validityDays: data.validityDays,
        isOutcomeBased: data.isOutcomeBased,
        image: typeof data.image === 'object' && data.image !== null ? (data.image as Media).id : data.image,
        items: data.items.map(item => ({
          item: {
            relationTo: item.type === 'service' ? 'services' : 'products',
            value: item.id
          },
          quantity: item.quantity
        })),
        isActive: true
      };

      let result;
      if (isEditing && initialData?.id) {
         result = await updatePackage(initialData.id, payloadData);
      } else {
         result = await createPackage(payloadData);
      }
      
      if (result.success) {
        toast.success(isEditing ? "Package updated successfully" : "Package created successfully");
        router.push('/webapp/services/packages');
        router.refresh();
      } else {
        toast.error(result.error || (isEditing ? "Failed to update package" : "Failed to create package"));
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCombobox = (index: number, open: boolean) => {
    setOpenComboboxes(prev => ({ ...prev, [index]: open }));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Basic Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Package Details</CardTitle>
              <CardDescription>Basic information about the package.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Package Name</Label>
                <Input id="name" {...register("name")} placeholder="e.g. 10x Acne Treatment" />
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
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price (Selling)</Label>
                  <Input id="price" type="number" {...register("price")} />
                  {errors.price && <p className="text-sm text-red-500">{errors.price.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="originalPrice">Original Price (Display)</Label>
                  <Input id="originalPrice" type="number" {...register("originalPrice")} readOnly className="bg-gray-100" />
                  <p className="text-xs text-gray-500">Auto-calculated from items</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Package Items</CardTitle>
              <CardDescription>Add services or products included in this package.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-start gap-4 p-4 border rounded-lg bg-gray-50">
                  <div className="w-32 space-y-2">
                    <Label>Type</Label>
                    <Controller
                      control={control}
                      name={`items.${index}.type`}
                      render={({ field }) => (
                        <Select onValueChange={(val) => {
                          field.onChange(val);
                          setValue(`items.${index}.id`, ''); // Reset ID when type changes
                        }} value={field.value}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="service">Service</SelectItem>
                            <SelectItem value="product">Product</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  
                  <div className="flex-1 space-y-2">
                    <Label>Item</Label>
                    <Controller
                      control={control}
                      name={`items.${index}.id`}
                      render={({ field }) => {
                        const type = watch(`items.${index}.type`);
                        const options = type === 'service' ? services : products;
                        const selectedItem = options.find(opt => opt.id === field.value);

                        return (
                          <Popover open={openComboboxes[index]} onOpenChange={(open) => toggleCombobox(index, open)}>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={openComboboxes[index]}
                                className="w-full justify-between"
                              >
                                {field.value
                                  ? selectedItem?.name
                                  : `Select ${type}...`}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[400px] p-0">
                              <Command>
                                <CommandInput placeholder={`Search ${type}...`} />
                                <CommandList>
                                  <CommandEmpty>No {type} found.</CommandEmpty>
                                  <CommandGroup>
                                    {options.map((opt) => (
                                      <CommandItem
                                        key={opt.id}
                                        value={opt.name} // Search by name
                                        onSelect={() => {
                                          field.onChange(opt.id);
                                          toggleCombobox(index, false);
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            field.value === opt.id ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                        <div className="flex flex-col">
                                          <span>{opt.name}</span>
                                          <span className="text-xs text-gray-500">
                                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(opt.price)}
                                          </span>
                                        </div>
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        );
                      }}
                    />
                  </div>

                  <div className="w-24 space-y-2">
                    <Label>Quantity</Label>
                    <Input 
                      type="number" 
                      {...register(`items.${index}.quantity`)} 
                      min={1}
                    />
                  </div>

                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon"
                    className="mt-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() => remove(index)}
                  >
                    <Trash size={18} />
                  </Button>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                className="w-full border-dashed"
                onClick={() => append({ type: 'service', id: '', quantity: 1 })}
              >
                <Plus className="mr-2 h-4 w-4" /> Add Item
              </Button>
              {errors.items && <p className="text-sm text-red-500">{errors.items.message}</p>}
            </CardContent>
          </Card>

          {/* Add to Home Slider Section */}
          <AddToHomeSlider
            title={watchedName || ''}
            description={watchedDescription || ''}
            image={watchedImage}
            link={`/packages/${initialData?.id}`}
            label="View Package"
            disabled={!isEditing}
          />
          {!isEditing && (
            <p className="text-xs text-muted-foreground ml-1">
              Save the package first to add it to the Home Slider.
            </p>
          )}
        </div>

        {/* Right Column: Configuration */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Package Image</Label>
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

              <div className="space-y-2">
                <Label>Validity (Days)</Label>
                <Input type="number" {...register("validityDays")} />
                <p className="text-xs text-gray-500">Days until expiration (e.g. 365)</p>
              </div>

              <div className="flex items-center space-x-2">
                <Controller
                  control={control}
                  name="isOutcomeBased"
                  render={({ field }) => (
                    <Checkbox 
                      id="isOutcomeBased" 
                      checked={field.value} 
                      onCheckedChange={field.onChange} 
                    />
                  )}
                />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="isOutcomeBased">Outcome Based?</Label>
                  <p className="text-xs text-gray-500">
                    If checked, commission is withheld until package is marked finished.
                  </p>
                </div>
              </div>
            </CardContent>
            <div className="p-6 pt-0">
                <Button type="submit" className="w-full bg-ivy-primary hover:bg-ivy-primary/90" disabled={isLoading}>
                    {isLoading ? (isEditing ? "Updating..." : "Creating...") : (isEditing ? "Update Package" : "Create Package")}
                </Button>
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}
