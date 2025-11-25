import React from 'react';

interface LexicalNode {
  type: string;
  tag?: string;
  format?: number;
  style?: string;
  text?: string;
  children?: LexicalNode[];
  listType?: 'number' | 'bullet';
  [key: string]: any;
}

interface RichTextRendererProps {
  content: any;
  className?: string;
}

const IS_BOLD = 1;
const IS_ITALIC = 2;
const IS_STRIKETHROUGH = 4;
const IS_UNDERLINE = 8;
const IS_CODE = 16;
const IS_SUBSCRIPT = 32;
const IS_SUPERSCRIPT = 64;

const TextNode = ({ node }: { node: LexicalNode }) => {
  let text: React.ReactNode = node.text;

  // Handle newlines in text
  if (typeof text === 'string' && text.includes('\n')) {
    text = text.split('\n').map((line, i, arr) => (
      <React.Fragment key={i}>
        {line}
        {i < arr.length - 1 && <br />}
      </React.Fragment>
    ));
  }

  if (node.format) {
    if (node.format & IS_BOLD) {
      text = <strong>{text}</strong>;
    }
    if (node.format & IS_ITALIC) {
      text = <em>{text}</em>;
    }
    if (node.format & IS_STRIKETHROUGH) {
      text = <span className="line-through">{text}</span>;
    }
    if (node.format & IS_UNDERLINE) {
      text = <span className="underline">{text}</span>;
    }
    if (node.format & IS_CODE) {
      text = <code className="bg-gray-100 px-1 rounded">{text}</code>;
    }
  }

  return <>{text}</>;
};

const NodeRenderer = ({ node }: { node: LexicalNode }) => {
  if (node.type === 'text') {
    return <TextNode node={node} />;
  }

  const children = node.children?.map((child, i) => (
    <NodeRenderer key={i} node={child} />
  ));

  switch (node.type) {
    case 'paragraph':
      return <p className="mb-4 text-gray-800 leading-relaxed">{children}</p>;
    case 'heading':
      const Tag = (node.tag as keyof React.JSX.IntrinsicElements) || 'h1';
      const sizes = {
        h1: 'text-3xl font-bold mb-4 mt-6',
        h2: 'text-2xl font-bold mb-3 mt-5',
        h3: 'text-xl font-bold mb-2 mt-4',
        h4: 'text-lg font-bold mb-2 mt-3',
        h5: 'text-base font-bold mb-1 mt-2',
        h6: 'text-sm font-bold mb-1 mt-2',
      };
      return <Tag className={sizes[Tag as keyof typeof sizes]}>{children}</Tag>;
    case 'list':
      if (node.listType === 'number') {
        return <ol className="list-decimal list-inside mb-4 pl-4">{children}</ol>;
      }
      return <ul className="list-disc list-inside mb-4 pl-4">{children}</ul>;
    case 'listitem':
      return <li className="mb-1">{children}</li>;
    case 'quote':
      return <blockquote className="border-l-4 border-gray-300 pl-4 italic my-4">{children}</blockquote>;
    case 'link':
      return (
        <a href={node.fields?.url} target={node.fields?.newTab ? '_blank' : undefined} className="text-blue-600 hover:underline">
          {children}
        </a>
      );
    default:
      return <div className="mb-2">{children}</div>;
  }
};

export const RichTextRenderer: React.FC<RichTextRendererProps> = ({ content, className }) => {
  if (!content) {
    return <div className="text-gray-500 italic p-4 border border-dashed rounded">No content available to display.</div>;
  }

  // Handle potential localization nesting or raw structure
  // Sometimes Payload returns { en: { root: ... } } or just { root: ... }
  const actualContent = content.root 
    ? content 
    : (content.en?.root ? content.en : (content.vi?.root ? content.vi : null));

  if (!actualContent || !actualContent.root) {
    console.warn('RichTextRenderer: Invalid content structure', content);
    return <div className="text-red-500 italic p-4 border border-dashed border-red-300 rounded">Error: Content format is invalid.</div>;
  }

  return (
    <div className={`rich-text-content ${className || ''}`}>
      {actualContent.root.children.map((node: LexicalNode, i: number) => (
        <NodeRenderer key={i} node={node} />
      ))}
    </div>
  );
};
