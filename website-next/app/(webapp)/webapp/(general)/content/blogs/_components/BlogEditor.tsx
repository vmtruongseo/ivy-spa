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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { createPost, updatePost, createCategory } from '@/actions/content';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Post, Category, User } from '@/payload-types';
import { ArrowLeft, Save, Loader2, X, Plus, Check, ChevronsUpDown, Sparkles, Activity, Link as LinkIcon, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import LexicalEditor from '@/components/editor/LexicalEditor';
import { cn } from '@/lib/utils';
import { analyzeReadability } from '@/modules/content/utils/readability';
import { Badge } from '@/components/ui/badge';
import MediaPicker from '../../media/_components/MediaPicker';

const blogSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  excerpt: z.string().optional(),
  content: z.any().optional(),
  status: z.enum(['draft', 'published']).optional(),
  author: z.string().optional(),
  categories: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  image: z.any().optional(),
  publishedDate: z.string().optional(),
  meta: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    image: z.any().optional(),
  }).optional(),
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
      tags: post?.tags?.map(t => t.tag).filter((t): t is string => typeof t === 'string') || [],
      image: post?.image || undefined,
      publishedDate: post?.publishedDate ? new Date(post.publishedDate).toISOString().split('T')[0] : undefined,
      meta: {
        title: post?.meta?.title || '',
        description: post?.meta?.description || '',
        image: post?.meta?.image || undefined,
      }
    }
  });

  const [tagInput, setTagInput] = useState('');
  const [openCategory, setOpenCategory] = useState(false);
  const [categoriesList, setCategoriesList] = useState(categories);
  const [searchTerm, setSearchTerm] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [editorKey, setEditorKey] = useState(0);

  // Advanced AI Features
  const [contentText, setContentText] = useState('');
  const [internalLinks, setInternalLinks] = useState<any[]>([]);
  const [isAnalyzingLinks, setIsAnalyzingLinks] = useState(false);

  const readability = analyzeReadability(contentText);

  const analyzeLinks = async () => {
    if (!contentText) {
      toast.error("Please write some content first.");
      return;
    }
    setIsAnalyzingLinks(true);
    try {
      const res = await fetch('/api/ai/writer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'internal-links', prompt: contentText })
      });
      const data = await res.json();
      if (data.content) {
        // Handle both stringified JSON and direct object
        const links = typeof data.content === 'string' ? JSON.parse(data.content) : data.content;
        setInternalLinks(links);
        toast.success("Found link suggestions!");
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to analyze links");
    } finally {
      setIsAnalyzingLinks(false);
    }
  };

  const generateAIContent = async (type: string, prompt: string, fieldName: any) => {
    if (!prompt) {
      toast.error("Please enter a title or content first.");
      return;
    }
    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai/writer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, prompt }),
      });
      const data = await res.json();
      if (data.content) {
        let content = data.content.replace(/^"|"$/g, '');
        // If it's content/outline, we might want to wrap it in HTML or just pass string
        // LexicalEditor handles string as HTML/Text
        if (fieldName === 'content') {
          // Convert Markdown to HTML if possible, or just pass as text
          // For now, let's assume simple text/markdown is fine or Lexical handles it
          // Actually, LexicalEditor treats string as HTML. Markdown might look raw.
          // But for outline, it's fine.
          setEditorKey(prev => prev + 1);
        }
        form.setValue(fieldName, content);
        toast.success('Generated successfully');
      } else {
        toast.error('Failed to generate content');
      }
    } catch (error) {
      toast.error('Error generating content');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement> | React.MouseEvent) => {
    if (e.type === 'keydown' && (e as React.KeyboardEvent).key !== 'Enter') return;
    e.preventDefault();

    const tag = tagInput.trim();
    if (!tag) return;

    const currentTags = form.getValues('tags') || [];
    if (!currentTags.includes(tag)) {
      form.setValue('tags', [...currentTags, tag]);
    }
    setTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    const currentTags = form.getValues('tags') || [];
    form.setValue('tags', currentTags.filter(tag => tag !== tagToRemove));
  };

  const onSubmit = async (data: BlogValues) => {
    setIsSaving(true);
    try {
      const payload = {
        ...data,
        tags: data.tags?.map(tag => ({ tag })) || [],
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
          {post?.slug && (
            <Button variant="outline" asChild>
              <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer">
                <ChevronsUpDown className="w-4 h-4 mr-2" />
                Preview
              </a>
            </Button>
          )}
          <Button type="submit" disabled={isSaving}>
            {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="content" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="seo">SEO</TabsTrigger>
            </TabsList>

            <TabsContent value="content">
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
                    <Label>Featured Image</Label>
                    <Controller
                      control={form.control}
                      name="image"
                      render={({ field }) => (
                        <MediaPicker
                          value={field.value}
                          onSelect={field.onChange}
                        />
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Excerpt</Label>
                    <Textarea {...form.register('excerpt')} placeholder="Short summary..." />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label>Body</Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 text-xs"
                        disabled={isGenerating}
                        onClick={() => generateAIContent('outline', form.getValues('title'), 'content')}
                      >
                        {isGenerating ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Sparkles className="w-3 h-3 mr-1" />}
                        Generate Outline
                      </Button>
                    </div>
                    <Controller
                      control={form.control}
                      name="content"
                      render={({ field }) => (
                        <LexicalEditor
                          key={editorKey}
                          initialValue={field.value}
                          onTextChange={setContentText}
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
            </TabsContent>

            <TabsContent value="seo">
              <Card>
                <CardHeader>
                  <CardTitle>SEO Settings</CardTitle>
                  <CardDescription>Manage meta title and description for search engines.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Meta Title</Label>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Recommended length: 50-60 characters</span>
                      <span className={cn(
                        (form.watch('meta.title')?.length || 0) > 60 ? "text-red-500" : "text-green-500"
                      )}>
                        {form.watch('meta.title')?.length || 0} characters
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Input {...form.register('meta.title')} placeholder="SEO Title" />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={isGenerating}
                        onClick={() => generateAIContent('meta-title', form.getValues('title') || form.getValues('content'), 'meta.title')}
                        title="Auto-generate Title"
                      >
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Meta Description</Label>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Recommended length: 150-160 characters</span>
                      <span className={cn(
                        (form.watch('meta.description')?.length || 0) > 160 ? "text-red-500" : "text-green-500"
                      )}>
                        {form.watch('meta.description')?.length || 0} characters
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Textarea {...form.register('meta.description')} placeholder="SEO Description" />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={isGenerating}
                        onClick={() => generateAIContent('meta-description', form.getValues('content') || form.getValues('title'), 'meta.description')}
                        title="Auto-generate Description"
                      >
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Meta Image</Label>
                    <Controller
                      control={form.control}
                      name="meta.image"
                      render={({ field }) => (
                        <MediaPicker
                          value={field.value}
                          onSelect={field.onChange}
                        />
                      )}
                    />
                  </div>

                  <div className="mt-6 p-4 border rounded-lg bg-white">
                    <Label className="mb-2 block">Google Search Preview</Label>
                    <div className="max-w-[600px] font-arial">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center text-xs">
                          IVY
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm text-[#202124]">IVY Beauty & Spa</span>
                          <span className="text-xs text-[#5f6368]">{process.env.NEXT_PUBLIC_SERVER_URL}/blog/{form.watch('slug') || 'post-slug'}</span>
                        </div>
                      </div>
                      <h3 className="text-xl text-[#1a0dab] hover:underline cursor-pointer truncate">
                        {form.watch('meta.title') || form.watch('title') || 'Post Title'}
                      </h3>
                      <p className="text-sm text-[#4d5156] line-clamp-2">
                        {form.watch('meta.description') || form.watch('excerpt') || 'Please enter a meta description to see how it will look in search results.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <div className="p-4 border rounded-lg bg-slate-50">
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <Activity className="w-4 h-4" /> Readability Score
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Flesch-Kincaid Grade:</span>
                          <span className="font-bold">{readability.fleschKincaidGrade}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Reading Ease:</span>
                          <span className={cn("font-bold", readability.readingEase > 60 ? "text-green-600" : "text-orange-500")}>
                            {readability.readingEase}/100
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Reading Time:</span>
                          <span>{readability.readingTimeMinutes} min</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground text-xs pt-2 border-t">
                          <span>Words: {readability.wordCount}</span>
                          <span>Sentences: {readability.sentenceCount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 border rounded-lg bg-slate-50">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold flex items-center gap-2">
                          <LinkIcon className="w-4 h-4" /> Internal Links
                        </h4>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={analyzeLinks}
                          disabled={isAnalyzingLinks}
                        >
                          {isAnalyzingLinks ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                        </Button>
                      </div>

                      {internalLinks.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                          Click refresh to get AI suggestions for internal linking.
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-[150px] overflow-y-auto">
                          {internalLinks.map((link, i) => (
                            <div key={i} className="text-xs p-2 bg-white rounded border">
                              <div className="font-medium text-blue-600">{link.text}</div>
                              <div className="text-muted-foreground truncate">{link.url}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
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
                <div className="flex gap-2">
                  <Controller
                    control={form.control}
                    name="categories"
                    render={({ field }) => (
                      <Popover open={openCategory} onOpenChange={setOpenCategory}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openCategory}
                            className="w-full justify-between"
                          >
                            {field.value?.[0]
                              ? categoriesList.find((category) => category.id === field.value?.[0])?.name
                                ? (typeof categoriesList.find((category) => category.id === field.value?.[0])?.name === 'string'
                                  ? categoriesList.find((category) => category.id === field.value?.[0])?.name
                                  : (categoriesList.find((category) => category.id === field.value?.[0])?.name as any)?.en)
                                : "Select category..."
                              : "Select category..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                          <Command>
                            <CommandInput placeholder="Search category..." onValueChange={setSearchTerm} />
                            <CommandList>
                              <CommandEmpty>
                                <div className="p-2">
                                  <p className="text-sm text-muted-foreground mb-2">No category found.</p>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full"
                                    onClick={async () => {
                                      if (!searchTerm) return;
                                      const res = await createCategory(searchTerm);
                                      if (res.success && res.data) {
                                        setCategoriesList([...categoriesList, res.data as Category]);
                                        field.onChange([res.data.id]);
                                        setOpenCategory(false);
                                        toast.success(`Category "${searchTerm}" created`);
                                      } else {
                                        toast.error('Failed to create category');
                                      }
                                    }}
                                  >
                                    Create "{searchTerm}"
                                  </Button>
                                </div>
                              </CommandEmpty>
                              <CommandGroup>
                                {categoriesList.map((category) => (
                                  <CommandItem
                                    key={category.id}
                                    value={typeof category.name === 'string' ? category.name : (category.name as any)?.en || category.id}
                                    onSelect={() => {
                                      field.onChange([category.id]);
                                      setOpenCategory(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        field.value?.[0] === category.id ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {typeof category.name === 'string' ? category.name : (category.name as any)?.en}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    )}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() => setOpenCategory(true)}
                    title="Add Category"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Tags</Label>
                <div className="flex gap-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    placeholder="Add a tag..."
                  />
                  <Button type="button" size="icon" variant="outline" onClick={handleAddTag}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Controller
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                      <>
                        {field.value?.map((tag, index) => (
                          <div key={index} className="flex items-center gap-1 bg-secondary text-secondary-foreground px-2 py-1 rounded-md text-sm">
                            <span>{tag}</span>
                            <button
                              type="button"
                              onClick={() => removeTag(tag)}
                              className="hover:text-destructive"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </>
                    )}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
