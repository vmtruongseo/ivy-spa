'use client';

import React from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { EditorState } from 'lexical';

const theme = {
  paragraph: 'mb-2',
  text: {
    bold: 'font-bold',
    italic: 'italic',
    underline: 'underline',
  },
};

function onError(error: any) {
  console.error(error);
}

interface LexicalEditorProps {
  initialJSON?: any;
  onChange: (editorState: EditorState) => void;
}

export default function LexicalEditor({ initialJSON, onChange }: LexicalEditorProps) {
  const initialConfig = {
    namespace: 'ConsentFormEditor',
    theme,
    onError,
    editorState: initialJSON ? JSON.stringify(initialJSON) : undefined,
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="relative border rounded-md p-4 min-h-[300px] bg-white focus-within:ring-2 focus-within:ring-ivy-primary/20 transition-all">
        <RichTextPlugin
          contentEditable={<ContentEditable className="outline-none min-h-[300px] prose max-w-none" />}
          placeholder={<div className="absolute top-4 left-4 text-gray-400 pointer-events-none">Start typing...</div>}
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <OnChangePlugin onChange={(editorState) => onChange(editorState)} />
      </div>
    </LexicalComposer>
  );
}
