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
import { updateProduct } from '@/actions/catalog';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Product, Category, Media } from '@/payload-types';
import { ArrowLeft, Save, Loader2, Eye } from 'lucide-react';
import Link from 'next/link';
import MediaPicker from '@/app/(webapp)/webapp/(general)/content/media/_components/MediaPicker';
import AddToHomeSlider from '@/components/admin/AddToHomeSlider';
import Image from 'next/image';
import LexicalEditor from '@/components/editor/LexicalEditor';

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  sku: z.string().min(1, "SKU is required"),
  price: z.coerce.number().min(0),
  category: z.string().optional(),
  description: z.string().optional(),
  stockQuantity: z.coerce.number().min(0),
  lowStockThreshold: z.coerce.number().min(0),
  unit: z.enum(['pcs', 'ml', 'g', 'box', 'set']).optional(),
  image: z.any().optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductEditorProps {
  product: Product & { unit?: 'pcs' | 'ml' | 'g' | 'box' | 'set' };
  categories: Category[];
}

export default function ProductEditor({ product, categories }: ProductEditorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const getInitialValue = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
  };

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: getInitialValue(product.name),
      sku: product.sku || '',
      price: product.price || 0,
      category: typeof product.category === 'object' ? product.category?.id : product.category || '',
      description: getInitialValue(product.description),
      stockQuantity: product.stockQuantity || 0,
      lowStockThreshold: product.lowStockThreshold || 5,
      unit: product.unit || 'pcs',
      image: product.image,
    },
  });

  const watchedImage = watch('image');
  const watchedName = watch('name');
  const watchedDescription = watch('description');

  const onSubmit = async (data: ProductFormValues) => {
    setIsLoading(true);
    try {
      const payload = {
        ...data,
        image: typeof data.image === 'object' ? (data.image as any)?.id : data.image,
      };
      const result = await updateProduct(product.id, payload);
      
      if (result.success) {
        toast.success("Product updated successfully");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update product");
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
        <Link href="/webapp/products" className="flex items-center text-gray-500 hover:text-gray-900">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Products
        </Link>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.open(`/products/${product.slug || product.id}`, '_blank')}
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
              <CardTitle>Product Details</CardTitle>
              <CardDescription>Basic information about the product.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name</Label>
                  <Input id="name" {...register("name")} />
                  {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input id="sku" {...register("sku")} />
                  {errors.sku && <p className="text-sm text-red-500">{errors.sku.message}</p>}
                </div>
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
              <CardTitle>Pricing & Inventory</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price (VND)</Label>
                  <Input id="price" type="number" {...register("price")} />
                  {errors.price && <p className="text-sm text-red-500">{errors.price.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Controller
                    control={control}
                    name="unit"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pcs">Pieces (pcs)</SelectItem>
                          <SelectItem value="ml">Milliliters (ml)</SelectItem>
                          <SelectItem value="g">Grams (g)</SelectItem>
                          <SelectItem value="box">Box</SelectItem>
                          <SelectItem value="set">Set</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="stockQuantity">Stock Quantity</Label>
                  <Input id="stockQuantity" type="number" {...register("stockQuantity")} />
                  {errors.stockQuantity && <p className="text-sm text-red-500">{errors.stockQuantity.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
                  <Input id="lowStockThreshold" type="number" {...register("lowStockThreshold")} />
                  {errors.lowStockThreshold && <p className="text-sm text-red-500">{errors.lowStockThreshold.message}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Add to Home Slider Section */}
          <AddToHomeSlider
            title={watchedName || ''}
            description={watchedDescription || ''}
            image={watchedImage}
            link={`/products/${product.slug || product.id}`}
            label="Shop Now"
            disabled={false}
          />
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
                <Label>Product Image</Label>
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
        </div>
      </div>
    </form>
  );
}
