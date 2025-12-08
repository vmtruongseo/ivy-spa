'use client'

import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createPost, updatePost } from '@/actions/content';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Post, Category, User } from '@/payload-types';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';
import LexicalEditor from './LexicalEditor';

const blogSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  excerpt: z.string().optional(),
  content: z.any().optional(),
  status: z.enum(['draft', 'published']).optional(),
  author: z.string().optional(),
  categories: z.array(z.string()).optional(),
  publishedDate: z.string().optional(),
});

type BlogValues = z.infer<typeof blogSchema>;

interface BlogEditorProps {
  post?: Post;
  categories: Category[];
  users: User[]; // For author selection
}

export default function BlogEditor({ post, categories, users }: BlogEditorProps) {
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const form = useForm<BlogValues>({
    resolver: zodResolver(blogSchema),
    defaultValues: {
      title: post?.title || '',
      slug: post?.slug || '',
      excerpt: post?.excerpt || '',
      content: post?.content || undefined,
      status: post?.status || 'draft',
      author: typeof post?.author === 'object' ? post?.author?.id : post?.author || undefined,
      categories: post?.categories?.map(c => typeof c === 'object' ? c.id : c) || [],
      publishedDate: post?.publishedDate ? new Date(post.publishedDate).toISOString().split('T')[0] : undefined,
    }
  });

  const onSubmit = async (data: BlogValues) => {
    setIsSaving(true);
    try {
      const payload = {
        ...data,
        // Ensure content is passed correctly
      };

      let result;
      if (post) {
        result = await updatePost(post.id, payload);
      } else {
        result = await createPost(payload);
      }

      if (result.success) {
        toast.success(post ? 'Post updated' : 'Post created');
        router.push('/webapp/content/blogs');
      } else {
        toast.error(result.error || 'Something went wrong');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/webapp/content/blogs">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            {post ? 'Edit Post' : 'New Post'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button type="submit" disabled={isSaving}>
            {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input {...form.register('title')} placeholder="Post title" />
                {form.formState.errors.title && (
                  <p className="text-sm text-red-500">{form.formState.errors.title.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input {...form.register('slug')} placeholder="post-slug" />
                 {form.formState.errors.slug && (
                  <p className="text-sm text-red-500">{form.formState.errors.slug.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Excerpt</Label>
                <Textarea {...form.register('excerpt')} placeholder="Short summary..." />
              </div>

              <div className="space-y-2">
                <Label>Body</Label>
                <Controller
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <LexicalEditor 
                      initialJSON={field.value}
                      onChange={(editorState) => {
                        const json = editorState.toJSON();
                        field.onChange(json);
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
                <Label>Status</Label>
                <Controller
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value || 'draft'}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Published Date</Label>
                <Input type="date" {...form.register('publishedDate')} />
              </div>

              <div className="space-y-2">
                <Label>Author</Label>
                <Controller
                  control={form.control}
                  name="author"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select author" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map(user => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name || user.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Categories</Label>
                 <Controller
                  control={form.control}
                  name="categories"
                  render={({ field }) => (
                    <Select 
                        onValueChange={(val) => field.onChange([val])} 
                        defaultValue={field.value?.[0]}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {typeof cat.name === 'string' ? cat.name : (cat.name as any)?.en || cat.id}
                          </SelectItem>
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
