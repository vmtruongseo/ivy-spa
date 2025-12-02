# Customer Support Module

This module provides a comprehensive Customer Support Center with AI capabilities.

## Features

- **Live Chat Widget**: Real-time chat for customers on the website.
- **AI Agent**: RAG-powered assistant using OpenAI to answer questions about Services and Promotions.
- **Unified Inbox**: Agent dashboard to manage conversations from Web, Zalo, and Facebook (Adapters ready).
- **Ticket Kanban**: Visual board for tracking support tickets.

## Configuration

### Environment Variables
Add the following to your `.env` file:

```env
OPENAI_API_KEY=sk-...
ZALO_OA_SECRET=... (Optional)
ZALO_OA_ACCESS_TOKEN=... (Optional)
FB_PAGE_ACCESS_TOKEN=... (Optional)
FB_APP_SECRET=... (Optional)
```

### Components

- **ChatWidget**: Add to `app/(website)/layout.tsx`.
- **AgentInbox**: Page at `/webapp/support/inbox`.
- **TicketKanban**: Page at `/webapp/support/kanban`.

## Architecture

- **Services**: `AIService` (AI Logic), `ChannelFactory` (Channel Adapters).
- **Collections**: `ChatSessions`, `ChatMessages`, `ChannelConfigs`, `CannedResponses`, `KnowledgeBase`.
- **API**: `POST /api/chat` handles message processing.

## Usage

1. **Chat Widget**: Automatically appears on the website.
2. **Agent Dashboard**: Access via the "Support" menu in the Admin/Staff Dashboard.
3. **AI Context**: Populate `Services` and `Promotions` collections to give the AI knowledge.
