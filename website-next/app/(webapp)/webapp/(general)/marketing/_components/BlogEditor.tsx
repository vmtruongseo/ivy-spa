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
import { updateBlog } from '@/actions/marketing';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Post, Category } from '@/payload-types';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';

const blogSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  category: z.string().optional(),
  excerpt: z.string().optional(),
  // content: z.any(), // RichText handling is complex, skipping for now or treating as string if possible
  // For now we will just handle basic fields. RichText editor integration is a larger task.
});

type BlogFormValues = z.infer<typeof blogSchema>;

interface BlogEditorProps {
  blog: Post;
  categories: Category[];
}

export default function BlogEditor({ blog, categories }: BlogEditorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const getInitialValue = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
  };

  const { register, control, handleSubmit, formState: { errors } } = useForm<BlogFormValues>({
    resolver: zodResolver(blogSchema),
    defaultValues: {
      title: getInitialValue(blog.title),
      slug: blog.slug || '',
      category: Array.isArray(blog.categories) && blog.categories.length > 0 
        ? (typeof blog.categories[0] === 'object' ? blog.categories[0]?.id : blog.categories[0])
        : (typeof blog.categories === 'string' ? blog.categories : ''),
      excerpt: getInitialValue(blog.excerpt),
    },
  });

  const onSubmit = async (data: BlogFormValues) => {
    setIsLoading(true);
    try {
      const result = await updateBlog(blog.id, data);
      
      if (result.success) {
        toast.success("Blog updated successfully");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update blog");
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
        <Link href="/webapp/marketing?tab=blogs" className="flex items-center text-gray-500 hover:text-gray-900">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Blogs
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
              <CardTitle>Content</CardTitle>
              <CardDescription>Blog post content.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" {...register("title")} />
                {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input id="slug" {...register("slug")} />
                {errors.slug && <p className="text-sm text-red-500">{errors.slug.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt">Excerpt</Label>
                <Textarea id="excerpt" {...register("excerpt")} className="min-h-[100px]" />
                {errors.excerpt && <p className="text-sm text-red-500">{errors.excerpt.message}</p>}
              </div>
              
              <div className="p-4 bg-yellow-50 text-yellow-800 rounded-md text-sm">
                Note: Full Rich Text editing is currently only available in the CMS. 
                <a href={`/admin/collections/blogs/${blog.id}`} target="_blank" className="underline ml-1">Open CMS</a>
              </div>
            </CardContent>
          </Card>
        </div>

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
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
