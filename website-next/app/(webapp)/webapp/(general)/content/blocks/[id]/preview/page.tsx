import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import { RenderBlocks } from '@/components/blocks/RenderBlocks';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default async function PreviewBlockPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();

  try {
    const block = await payload.findByID({
      collection: 'blocks',
      id,
      depth: 2,
    });

    if (!block) {
      notFound();
    }

    return (
      <div className="min-h-screen bg-white">
        <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/webapp/content/blocks">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Blocks
              </Link>
            </Button>
            <span className="font-semibold text-gray-900">Preview: {block.name}</span>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/webapp/content/blocks/${block.id}`}>
              Edit Block
            </Link>
          </Button>
        </div>

        <div className="pt-20">
          {/* Render the block content */}
          {block.content && <RenderBlocks blocks={block.content} />}
          
          {!block.content || block.content.length === 0 && (
            <div className="flex items-center justify-center h-[50vh] text-gray-500">
              This block has no content to preview.
            </div>
          )}
        </div>
      </div>
    );
  } catch (error) {
    notFound();
  }
}
