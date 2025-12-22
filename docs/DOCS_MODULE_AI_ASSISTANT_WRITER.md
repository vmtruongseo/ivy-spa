# AI Assistant Writer & SEO Module

**Version:** 1.0.0 (Draft)
**Status:** Planned
**Target:** Phase 4 Extension

## 📋 Overview

This module aims to integrate AI-powered writing assistance directly into the WebApp Editor (BlogEditor) and provide real-time SEO optimization suggestions. It bridges the gap between the existing **AI Assistant Module** (Support/RAG) and content creation workflows.

## 🎯 Objectives

1.  **AI Writing Assistant**:
    *   Generate outlines, expand points, rewrite for tone, and fix grammar directly in the editor.
    *   Context-aware writing based on existing content.
2.  **SEO Optimization**:
    *   Real-time analysis of content (keyword density, readability).
    *   Auto-generate Meta Titles and Descriptions.
    *   Preview Google Search Results (SERP).
3.  **Integration**:
    *   Leverage the existing `AIProviderService` (OpenAI/Gemini) for generation.
    *   Store SEO data in PayloadCMS `meta` fields.

## 🏗️ Architecture

### 1. Editor Integration (`BlogEditor.tsx`)

*   **Floating AI Toolbar**: Appears on text selection (like Medium/Notion).
    *   Actions: "Improve writing", "Fix spelling", "Make shorter/longer".
*   **Sidebar Assistant**:
    *   "Generate Outline": Creates a structure based on the title.
    *   "Draft Section": Generates content for a specific heading.

### 2. SEO Plugin (Webapp Version)

*   **UI Component**: `SeoPreviewPanel`
    *   Inputs: Meta Title, Meta Description, Focus Keyword.
    *   Visuals: Google Mobile/Desktop Search Preview.
    *   Analysis:
        *   Title length check (50-60 chars).
        *   Description length check (150-160 chars).
        *   Keyword presence in Title, Description, and Content.

### 3. Backend Integration

*   **API Endpoint**: `/api/ai/generate-content`
    *   Uses `AIProviderService` to call OpenAI/Gemini.
    *   Prompt templates for "Blog Outline", "SEO Description", etc.

## ⚙️ Settings (AI Settings Global)

Extend `AISettings` to include Writer configuration:

```typescript
writer: {
  model: 'gpt-4o', // or 'gemini-1.5-pro'
  tone: 'professional', // 'casual', 'luxury', 'medical'
  language: 'vi', // Default generation language
  seo: {
    autoGenerateMeta: true,
    focusKeywordsLimit: 5
  }
}
```

## 🛣️ Implementation Roadmap

### Phase 1: UI & SEO Basics (Current)
- [x] Add SEO Meta fields to BlogEditor.
- [x] Add SERP Preview component.
- [ ] Add "Categories" search/create.

### Phase 2: AI Writer Integration (Future)
- [x] Create `/api/ai/writer` endpoint.
- [x] Implement Floating Toolbar in Lexical Editor. (Implemented as "Generate Outline" button)
- [x] Add "Auto-generate Meta" button using AI.

### Phase 3: Advanced Analysis
- [x] Readability Score (Flesch-Kincaid).
- [x] Internal linking suggestions (using Vector Store/Database).

## 📝 Usage Guide

1.  **Enable Module**: Go to Admin -> Globals -> AI Settings -> Writer.
2.  **Write**: Select text in editor to see AI options.
3.  **Optimize**: Check the "SEO" tab in the editor sidebar for scores and preview.
