'use client';

import React from 'react';

interface MarkdownTextProps {
    text: string;
    className?: string;
}

/**
 * Simple markdown-to-HTML renderer for basic formatting.
 * Supports: **bold**, *italic*, `code`, and line breaks.
 */
export function MarkdownText({ text, className = '' }: MarkdownTextProps) {
    if (!text) return null;

    // Process markdown to HTML
    const processMarkdown = (input: string): string => {
        let html = input
            // Escape HTML first
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            // Bold: **text** or __text__
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/__([^_]+)__/g, '<strong>$1</strong>')
            // Italic: *text* or _text_
            .replace(/\*([^*]+)\*/g, '<em>$1</em>')
            .replace(/_([^_]+)_/g, '<em>$1</em>')
            // Code: `code`
            .replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1 rounded text-sm">$1</code>')
            // Line breaks
            .replace(/\n/g, '<br />');

        return html;
    };

    const html = processMarkdown(text);

    return (
        <span
            className={className}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}

export default MarkdownText;
