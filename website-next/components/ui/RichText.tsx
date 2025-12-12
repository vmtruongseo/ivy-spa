import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface RichTextProps {
  content: any;
  className?: string;
}

export const RichText: React.FC<RichTextProps> = ({ content, className }) => {
  if (!content) return null;

  // If it's a string, render as HTML (legacy support)
  if (typeof content === 'string') {
    return <div className={cn("prose prose-ivy max-w-none", className)} dangerouslySetInnerHTML={{ __html: content }} />;
  }

  // If it's a Lexical object (has root)
  if (content.root) {
    return (
      <div className={cn("prose prose-ivy max-w-none", className)}>
        {serializeLexical(content.root)}
      </div>
    );
  }

  return null;
};

// Basic serializer function
const serializeLexical = (node: any): React.ReactNode => {
  if (!node) return null;

  switch (node.type) {
    case 'root':
      return <>{node.children?.map((child: any, i: number) => <React.Fragment key={i}>{serializeLexical(child)}</React.Fragment>)}</>;
    
    case 'paragraph':
      return (
        <p key={Math.random()} className="mb-4 text-gray-700 leading-relaxed">
          {node.children?.map((child: any, i: number) => <React.Fragment key={i}>{serializeLexical(child)}</React.Fragment>)}
        </p>
      );

    case 'heading':
      const Tag = node.tag as React.ElementType;
      const sizes = {
        h1: "text-3xl font-bold mt-8 mb-4 font-playfair",
        h2: "text-2xl font-bold mt-6 mb-3 font-playfair",
        h3: "text-xl font-bold mt-5 mb-2 font-playfair",
        h4: "text-lg font-bold mt-4 mb-2",
        h5: "text-base font-bold mt-3 mb-1",
        h6: "text-sm font-bold mt-2 mb-1",
      };
      return (
        <Tag key={Math.random()} className={cn(sizes[node.tag as keyof typeof sizes] || sizes.h2, "text-ivy-ink")}>
          {node.children?.map((child: any, i: number) => <React.Fragment key={i}>{serializeLexical(child)}</React.Fragment>)}
        </Tag>
      );

    case 'list':
      const ListTag = node.listType === 'bullet' ? 'ul' : 'ol';
      const listClass = node.listType === 'bullet' ? 'list-disc' : 'list-decimal';
      return (
        <ListTag key={Math.random()} className={`${listClass} pl-5 mb-4 space-y-1 text-gray-700`}>
          {node.children?.map((child: any, i: number) => <React.Fragment key={i}>{serializeLexical(child)}</React.Fragment>)}
        </ListTag>
      );

    case 'listitem':
      return (
        <li key={Math.random()}>
          {node.children?.map((child: any, i: number) => <React.Fragment key={i}>{serializeLexical(child)}</React.Fragment>)}
        </li>
      );

    case 'quote':
      return (
        <blockquote key={Math.random()} className="border-l-4 border-ivy-primary pl-4 italic my-4 text-gray-600 bg-gray-50 py-2 pr-2 rounded-r">
          {node.children?.map((child: any, i: number) => <React.Fragment key={i}>{serializeLexical(child)}</React.Fragment>)}
        </blockquote>
      );

    case 'text':
      let text = <>{node.text}</>;
      if (node.format & 1) text = <strong key={Math.random()}>{text}</strong>; // Bold
      if (node.format & 2) text = <em key={Math.random()}>{text}</em>; // Italic
      if (node.format & 8) text = <u key={Math.random()}>{text}</u>; // Underline
      if (node.format & 4) text = <s key={Math.random()}>{text}</s>; // Strikethrough
      if (node.format & 16) text = <code key={Math.random()} className="bg-gray-100 px-1 rounded text-sm font-mono text-red-500">{text}</code>; // Code
      return text;

    case 'link':
    case 'autolink':
       return (
        <Link key={Math.random()} href={node.fields?.url || '#'} target={node.fields?.newTab ? '_blank' : undefined} className="text-ivy-primary hover:underline font-medium">
           {node.children?.map((child: any, i: number) => <React.Fragment key={i}>{serializeLexical(child)}</React.Fragment>)}
        </Link>
       );

    case 'linebreak':
      return <br key={Math.random()} />;
    
    case 'upload':
      // Handle image uploads if fields exist
      if (node.value?.url) {
         return (
            <div key={Math.random()} className="my-6">
               <img src={node.value.url} alt={node.value.alt || ''} className="rounded-lg shadow-md max-w-full h-auto" />
               {node.value.caption && <p className="text-center text-sm text-gray-500 mt-2 italic">{node.value.caption}</p>}
            </div>
         )
      }
      return null;

    default:
      return (
        <span key={Math.random()}>
          {node.children?.map((child: any, i: number) => <React.Fragment key={i}>{serializeLexical(child)}</React.Fragment>)}
        </span>
      );
  }
};
