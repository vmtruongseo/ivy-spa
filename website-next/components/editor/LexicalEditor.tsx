'use client';

import React from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { EditorState, LexicalEditor as LexicalEditorType, $getRoot, $insertNodes } from 'lexical';
import { $generateNodesFromDOM } from '@lexical/html';
import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { ListNode, ListItemNode } from '@lexical/list';
import { LinkNode, AutoLinkNode } from '@lexical/link';
import { CodeNode } from '@lexical/code';
import ToolbarPlugin from './ToolbarPlugin';

const theme = {
  paragraph: 'mb-2',
  text: {
    bold: 'font-bold',
    italic: 'italic',
    underline: 'underline',
    strikethrough: 'line-through',
    code: 'bg-gray-100 rounded px-1 font-mono text-sm',
  },
  heading: {
    h1: 'text-3xl font-bold mb-4',
    h2: 'text-2xl font-bold mb-3',
    h3: 'text-xl font-bold mb-2',
  },
  list: {
    ul: 'list-disc list-outside ml-5 mb-2',
    ol: 'list-decimal list-outside ml-5 mb-2',
    listitem: 'pl-1',
  },
  quote: 'border-l-4 border-gray-300 pl-4 italic my-4',
  link: 'text-blue-600 hover:underline cursor-pointer',
  code: 'bg-gray-100 rounded p-4 font-mono text-sm block my-2 whitespace-pre overflow-x-auto',
};

function onError(error: any) {
  console.error(error);
}

interface LexicalEditorProps {
  initialValue?: any;
  onChange: (editorState: EditorState) => void;
  onTextChange?: (text: string) => void;
  placeholder?: string;
  namespace?: string;
}

export default function LexicalEditor({ 
  initialValue, 
  onChange, 
  onTextChange,
  placeholder = "Start typing...",
  namespace = "RichTextEditor"
}: LexicalEditorProps) {
  const initialConfig = {
    namespace,
    theme,
    onError,
    nodes: [
      HeadingNode,
      QuoteNode,
      ListNode,
      ListItemNode,
      LinkNode,
      AutoLinkNode,
      CodeNode,
    ],
    editorState: (editor: LexicalEditorType) => {
      if (!initialValue) return;

      // Case 1: Lexical JSON Object
      if (typeof initialValue === 'object' && initialValue.root) {
        const state = editor.parseEditorState(JSON.stringify(initialValue));
        editor.setEditorState(state);
        return;
      }

      // Case 2: String (HTML or JSON string)
      if (typeof initialValue === 'string') {
        // Try parsing as JSON first
        try {
          const parsed = JSON.parse(initialValue);
          if (parsed && parsed.root) {
            const state = editor.parseEditorState(initialValue);
            editor.setEditorState(state);
            return;
          }
        } catch (e) {
          // Not JSON, proceed as HTML
        }

        // Treat as HTML
        editor.update(() => {
          const parser = new DOMParser();
          const dom = parser.parseFromString(initialValue, 'text/html');
          const nodes = $generateNodesFromDOM(editor, dom);
          $getRoot().select();
          $insertNodes(nodes);
        });
      }
    },
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="relative border rounded-md bg-white focus-within:ring-2 focus-within:ring-ivy-primary/20 transition-all">
        <ToolbarPlugin />
        <div className="p-4 min-h-[300px]">
          <RichTextPlugin
            contentEditable={<ContentEditable className="outline-none min-h-[300px] prose max-w-none" />}
            placeholder={<div className="absolute top-[60px] left-4 text-gray-400 pointer-events-none">{placeholder}</div>}
            ErrorBoundary={LexicalErrorBoundary}
          />
          <HistoryPlugin />
          <ListPlugin />
          <LinkPlugin />
          <OnChangePlugin onChange={(editorState) => {
            onChange(editorState);
            if (onTextChange) {
                editorState.read(() => {
                    const text = $getRoot().getTextContent();
                    onTextChange(text);
                });
            }
          }} />
        </div>
      </div>
    </LexicalComposer>
  );
}
