# AI Chatbot Module

> 🏠 **Architecture:** [Modular Monolith Architecture](./DOCS_ARCHITECTURE_MODULAR_MONOLITH.md)

## Overview
Intelligent assistant for customer support and booking inquiries.

## Current Assessment
**Status:** 🚧 In Development
- **Chat Widget:** UI component exists but is not fully connected.
- **Knowledge Base:** Schema created for RAG.
- **LLM Integration:** Placeholder API endpoints ready for OpenAI key.
- **UI:** Chat bubble visible on frontend when enabled.

## Features
1.  **Chat Widget**: Floating UI for customer interaction.
2.  **Knowledge Base**: RAG (Retrieval-Augmented Generation) source.
3.  **LLM Integration**: Ready for OpenAI/Gemini connection.

## Data Schema
- **Collection**: `KnowledgeBase`
    - `question`
    - `answer`
    - `tags`
    - `embedding` (Vector)

## Folder Structure
```
src/modules/ai/
├── collections/
│   └── KnowledgeBase.ts    # Q&A pairs
├── components/
│   └── ChatWidget.tsx      # Floating bubble
├── api/
│   └── chat/               # API route for LLM
└── lib/
    └── openai.ts           # LLM client wrapper
```

## Quickstart
**For Developers:**
1.  **Enable Module:** Go to Admin > Settings > Modules > Enable AI.
2.  **Configure Key:** Add `OPENAI_API_KEY` to `.env`.
3.  **Add Knowledge:** Create `KnowledgeBase` entries (e.g., "Opening Hours").
4.  **Test:** Open the website and click the chat bubble.

**For Users:**
- **Admins:** Manage Q&A in the "AI Knowledge Base" section.
- **Customers:** Chat with the bot for instant answers.

## Expansion Proposals (Roadmap)
- **Phase 2**: Booking capability directly within chat.
- **Phase 3**: Voice interaction.
- **Phase 4**: Sentiment analysis of customer conversations.
