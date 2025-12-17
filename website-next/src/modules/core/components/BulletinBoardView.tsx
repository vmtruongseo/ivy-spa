'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Megaphone, AlertCircle, Info } from 'lucide-react'
import { format } from 'date-fns'

interface Announcement {
  id: string
  title: string
  content: any // RichText
  priority: 'normal' | 'important' | 'urgent'
  publishedDate: string
  author?: {
    name: string
  } | string
}

export function BulletinBoardView({ announcements }: { announcements: Announcement[] }) {
  const [selected, setSelected] = useState<Announcement | null>(null)

  const getIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return <AlertCircle className="h-5 w-5 text-red-500" />
      case 'important': return <Info className="h-5 w-5 text-amber-500" />
      default: return <Megaphone className="h-5 w-5 text-blue-500" />
    }
  }

  const getBadgeVariant = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive'
      case 'important': return 'secondary' // or custom amber
      default: return 'outline'
    }
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Megaphone className="h-5 w-5" />
          Bulletin Board
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          <div className="space-y-4">
            {announcements.length === 0 && (
              <p className="text-muted-foreground text-center py-8">No announcements yet.</p>
            )}
            {announcements.map((item) => (
              <Dialog key={item.id}>
                <DialogTrigger asChild>
                  <div className="flex items-start gap-3 p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors">
                    {getIcon(item.priority)}
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium leading-none">{item.title}</p>
                        <Badge variant={getBadgeVariant(item.priority) as any} className="text-xs capitalize">
                          {item.priority}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{format(new Date(item.publishedDate), 'MMM d, yyyy')}</span>
                        <span>{typeof item.author === 'object' ? item.author?.name : 'Admin'}</span>
                      </div>
                    </div>
                  </div>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      {getIcon(item.priority)}
                      {item.title}
                    </DialogTitle>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                        <Badge variant={getBadgeVariant(item.priority) as any}>{item.priority}</Badge>
                        <span>•</span>
                        <span>{format(new Date(item.publishedDate), 'PPP')}</span>
                        <span>•</span>
                        <span>By {typeof item.author === 'object' ? item.author?.name : 'Admin'}</span>
                    </div>
                  </DialogHeader>
                  <div className="mt-4 prose dark:prose-invert max-w-none">
                    {/* Simple RichText renderer or use a library */}
                    {/* For now, assuming content is serialized or we just dump JSON if complex */}
                    {/* In a real app, use a RichText parser */}
                    <div dangerouslySetInnerHTML={{ __html: renderRichText(item.content) }} />
                  </div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

// Basic RichText serializer (placeholder)
function renderRichText(content: any): string {
  if (!content || !content.root || !content.root.children) return ''
  
  return content.root.children.map((node: any) => {
    if (node.type === 'paragraph') {
      return `<p>${node.children.map((c: any) => c.text).join('')}</p>`
    }
    if (node.type === 'heading') {
      return `<h${node.tag}>${node.children.map((c: any) => c.text).join('')}</h${node.tag}>`
    }
    // Add more handlers as needed
    return ''
  }).join('')
}
