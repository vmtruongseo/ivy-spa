'use client'

import React, { useState, useRef } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { Media } from '@/payload-types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Image as ImageIcon, Search, Loader2, Check, Upload } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import qs from 'qs';
import { toast } from 'sonner';

interface MediaPickerProps {
  value?: string | Media;
  onSelect: (media: Media) => void;
  trigger?: React.ReactNode;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function MediaPicker({ value, onSelect, trigger }: MediaPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { mutate } = useSWRConfig();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Debounce search could be added here, but for now simple state
  const query = qs.stringify({
    limit: 12,
    page,
    sort: '-createdAt',
    where: search ? {
      or: [
        { filename: { like: search } },
        { alt: { like: search } }
      ]
    } : undefined
  }, { addQueryPrefix: true });

  const { data, error, isLoading } = useSWR<{ docs: Media[], totalPages: number }>(
    `/api/media${query}`,
    fetcher
  );

  const handleSelect = (media: Media) => {
    onSelect(media);
    setOpen(false);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('alt', file.name.split('.')[0] || 'uploaded-image');

    const toastId = toast.loading("Uploading...");

    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        toast.success("Image uploaded", { id: toastId });
        // Revalidate all media queries
        mutate((key) => typeof key === 'string' && key.startsWith('/api/media'));
      } else {
        toast.error("Upload failed", { id: toastId });
      }
    } catch (err) {
      toast.error("Upload error", { id: toastId });
    }

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const selectedId = typeof value === 'string' ? value : value?.id;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="w-full justify-start text-left font-normal">
            <ImageIcon className="mr-2 h-4 w-4" />
            {value ? 'Change Image' : 'Select Image'}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Select Media</DialogTitle>
        </DialogHeader>

        <div className="flex items-center space-x-2 py-4">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search media..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-8"
            />
          </div>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleUpload}
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" />
            Upload
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto min-h-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full text-red-500">
              Failed to load media
            </div>
          ) : !data?.docs.length ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <ImageIcon className="h-12 w-12 mb-2 opacity-20" />
              <p>No media found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 p-1">
              {data.docs.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "group relative aspect-square cursor-pointer rounded-lg border-2 overflow-hidden transition-all hover:border-primary",
                    selectedId === item.id ? "border-primary ring-2 ring-primary ring-offset-2" : "border-transparent bg-muted"
                  )}
                  onClick={() => handleSelect(item)}
                >
                  {item.mimeType?.startsWith('image/') && item.url ? (
                    <Image
                      src={item.url}
                      alt={item.alt || item.filename || 'Media'}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full bg-muted text-muted-foreground">
                      <span className="text-xs break-all p-2">{item.filename}</span>
                    </div>
                  )}

                  {selectedId === item.id && (
                    <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1 shadow-sm">
                      <Check className="h-3 w-3" />
                    </div>
                  )}

                  <div className="absolute inset-x-0 bottom-0 bg-black/60 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-xs text-white truncate">{item.filename}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page} of {data.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              disabled={page === data.totalPages}
            >
              Next
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
