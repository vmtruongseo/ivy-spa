# MODULE ANALYSIS & DESIGN: WORKFLOW AUTOMATION ENGINE

## 1. Analysis of Current State & Requirements

### 1.1. Current Status

The initial documentation outlined a basic concept inspired by Vercel Workflow Builder. However, it lacked:

- **Detailed Execution Model:** How to handle retries, failures, and long-running processes.
- **State Management:** How data is passed between steps (Context Propagation).
- **Integration Specifics:** Concrete examples of connecting with the new Modular Monolith structure (`service-ops`, `crm`, etc.).
- **Scalability:** Handling high volumes of triggers.

### 1.2. Role in System

The **Workflow Automation Engine** serves as the **Central Nervous System** of the IVY Beauty & Spa platform.

- **Role:** Decouples business logic from core transactional code.
- **Goal:** Allow "No-Code" / "Low-Code" automation for admins (e.g., "Send SMS 1 day before appointment").
- **Scope:** Covers Marketing Automation, Operational Alerts, and CRM updates.

---

## 2. System Architecture Design

### 2.1. High-Level Architecture

The system follows an **Event-Driven Architecture (EDA)** combined with a **Job Queue** pattern.

```mermaid
graph TD
    %% Sources
    EventBus[Event Bus / Emitter] -->|1. Emit Event| TriggerListener
    Scheduler[Cron Scheduler] -->|1. Time Trigger| TriggerListener
  
    %% Engine Core
    subgraph "Workflow Engine (Module)"
        TriggerListener -->|2. Match Workflow| Orchestrator
        Orchestrator -->|3. Create Execution| DB[(PayloadCMS DB)]
        Orchestrator -->|4. Enqueue First Step| JobQueue[Redis / BullMQ]
      
        JobQueue -->|5. Pick Job| WorkflowWorker
      
        WorkflowWorker -->|6. Load Context| DB
        WorkflowWorker -->|7. Execute Action| ActionRegistry
      
        ActionRegistry -->|8. External API| Zalo[ZNS / SMS]
        ActionRegistry -->|9. Internal Service| Modules[CRM / Booking]
      
        WorkflowWorker -->|10. Save Output & Queue Next| Orchestrator
    end
```

### 2.2. Core Components

1. **Trigger Listener (The Ear):**

   - Listens to system events (e.g., `booking.created`, `customer.updated`) or Schedule ticks.
   - Filters events based on active Workflow configurations.
2. **Orchestrator (The Brain):**

   - Manages the lifecycle of a `WorkflowExecution`.
   - Determines the "Next Step" based on the DAG (Directed Acyclic Graph) structure.
   - Handles branching logic (If/Else).
3. **Job Queue (The Transport):**

   - **Technology:** **BullMQ** (backed by Redis).
   - Ensures reliability. If the server restarts, jobs persist.
   - Handles Retries and Backoff strategies (e.g., retry sending SMS 3 times).
4. **Action Registry (The Hands):**

   - A collection of predefined functions that the workflow can execute.
   - **Examples:** `send_zns`, `update_customer_tag`, `create_task`, `delay`.
5. **Visual Builder (The Interface):**

   - **Tech:** React Flow.
   - Allows admins to drag-and-drop nodes to define the JSON structure stored in the DB.

---

## 3. Detailed Functional Design

### 3.1. Data Flow & Context Propagation

Data must flow from the Trigger through each step. We use a **Global Context Object**.

**Context Structure:**

```json
{
  "trigger": {
    "type": "event",
    "name": "booking.created",
    "payload": { "bookingId": "123", "customerId": "456", "total": 5000000 }
  },
  "steps": {
    "step_1_check_vip": { "isVip": true },
    "step_2_calc_discount": { "discountAmount": 50000 }
  },
  "variables": {
    "temp_tag": "potential-vip"
  }
}
```

* **Variable Substitution:** Users can use `{{ trigger.payload.customerName }}` in input fields (e.g., SMS templates).

### 3.2. Step Types

1. **Trigger Node:** The starting point (Event, Schedule, Webhook).
2. **Action Node:** Performs a task (Send Email, Update DB).
3. **Logic Node:**
   - **Condition (If/Else):** Evaluates an expression (e.g., `trigger.payload.total > 1000000`).
   - **Delay:** Pauses execution (e.g., "Wait 24 hours").
   - **Switch:** Multi-path branching.

### 3.3. Error Handling & Reliability

- **Retries:** Each Action Node can define a retry policy (default: 3 attempts, exponential backoff).
- **Timeouts:** Prevent steps from hanging indefinitely.
- **Dead Letter Queue (DLQ):** Failed workflows are moved here for manual inspection.

---

## 4. Data Schema (PayloadCMS)

### 4.1. `workflows` (Definition)

```typescript
export const Workflows: CollectionConfig = {
  slug: 'workflows',
  admin: { useAsTitle: 'name', group: 'Automation' },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'isActive', type: 'checkbox', defaultValue: false },
    { 
      name: 'trigger', 
      type: 'group', 
      fields: [
        { name: 'type', type: 'select', options: ['event', 'schedule'] },
        { name: 'eventKey', type: 'text' }, // e.g., 'booking.created'
        { name: 'cronExpression', type: 'text' }
      ]
    },
    { 
      name: 'graph', 
      type: 'json', 
      required: true,
      // Stores React Flow nodes/edges and configuration
    }
  ]
}
```

### 4.2. `workflow-executions` (Runtime)

```typescript
export const WorkflowExecutions: CollectionConfig = {
  slug: 'workflow-executions',
  admin: { group: 'Automation' },
  fields: [
    { name: 'workflow', type: 'relationship', relationTo: 'workflows' },
    { name: 'status', type: 'select', options: ['pending', 'running', 'completed', 'failed', 'waiting'] },
    { name: 'context', type: 'json' }, // The full data context
    { name: 'currentStepId', type: 'text' },
    { 
      name: 'history', 
      type: 'array', 
      fields: [
        { name: 'stepId', type: 'text' },
        { name: 'status', type: 'select', options: ['success', 'failure'] },
        { name: 'startedAt', type: 'date' },
        { name: 'completedAt', type: 'date' },
        { name: 'output', type: 'json' },
        { name: 'error', type: 'text' }
      ]
    }
  ]
}
```

---

## 5. Integration with Modules

The Workflow Engine connects the Modular Monolith components.

| Module                | Integration Type  | Use Case Examples                                                  |
| :-------------------- | :---------------- | :----------------------------------------------------------------- |
| **Core (Auth)** | **Action**  | Reset password flow, Assign Role.                                  |
| **Service Ops** | **Trigger** | `booking.created`, `booking.cancelled`, `booking.completed`. |
| **Service Ops** | **Action**  | Auto-assign staff, Block calendar slot.                            |
| **CRM**         | **Trigger** | `customer.birthday` (via Scheduler), `customer.registered`.    |
| **CRM**         | **Action**  | Add Tag, Update Loyalty Points, Create Task for Sales.             |
| **Sales**       | **Trigger** | `order.paid`, `order.refunded`.                                |
| **Marketing**   | **Action**  | Send ZNS, Send Email, Send SMS.                                    |

---

## 6. Implementation Checklist

### Phase 1: Foundation (Backend Core)

- [x] **Infrastructure Setup**
  - [x] Install `bullmq` and `ioredis`.
  - [x] Configure Redis connection in `src/lib/redis.ts`.
  - [x] Create `src/modules/workflow-engine` directory structure.
- [x] **Data Schema Implementation**
  - [x] Create `Workflows` Collection (`src/modules/workflow-engine/collections/Workflows.ts`).
  - [x] Create `WorkflowExecutions` Collection (`src/modules/workflow-engine/collections/WorkflowExecutions.ts`).
  - [x] Create `WorkflowTemplates` Collection (`src/modules/workflow-engine/collections/WorkflowTemplates.ts`).
  - [x] Register collections in `payload.config.ts`.
- [x] **Event Bus System**
  - [x] Create `EventBus` service (`src/modules/workflow-engine/services/EventBus.ts`).
  - [x] Implement `emit` and `subscribe` methods.
  - [x] Create `TriggerListener` to listen to events and match workflows.
- [x] **Job Queue & Worker**
  - [x] Create `WorkflowQueue` service (`src/modules/workflow-engine/services/WorkflowQueue.ts`).
  - [x] Implement `WorkflowWorker` to process jobs (`src/modules/workflow-engine/workers/WorkflowWorker.ts`).
  - [x] Implement `Orchestrator` to manage execution lifecycle (`src/modules/workflow-engine/services/Orchestrator.ts`).

### Phase 2: Action Registry & Logic

- [x] **Action Registry**
  - [x] Create `ActionRegistry` (`src/modules/workflow-engine/registry/ActionRegistry.ts`).
  - [x] Implement Basic Actions: `logic.delay`, `logic.condition`.
  - [x] Implement CRM Actions: `action.crm.add_tag`, `action.crm.update_customer`.
  - [x] Implement Communication Actions: `action.zns.send`, `action.sms.send`.
- [x] **Context & Interpolation**
  - [x] Implement Variable Interpolation (Handlebars-like syntax).
  - [x] Implement Context Propagation logic in Worker.

### Phase 3: The Builder (Frontend UI)

- [x] **React Flow Integration**
  - [x] Create `WorkflowBuilder` component (`src/modules/workflow-engine/components/WorkflowBuilder.tsx`).
  - [x] Implement Custom Nodes: `TriggerNode`, `ActionNode`, `ConditionNode`.
  - [x] Implement Sidebar for Node Configuration.
- [x] **Management UI**
  - [x] Create Workflow List View.
  - [x] Create Execution History View (Logs).

### Phase 4: Advanced Features & AI

- [x] **AI Integration**
  - [x] Implement `action.ai.generate_content` node.
  - [x] Implement AI Workflow Generator (Text-to-JSON).
- [x] **Template Store**
  - [x] Create Template Store UI.
  - [x] Implement "Install Template" wizard.

### Phase 5: SaaS & Security (Skipped)

- [ ] **Multi-tenancy**
  - [ ] Add `tenantId` to all collections.
  - [ ] Update Event Bus to handle `tenantId`.
- [ ] **Security**
  - [ ] Implement Sandbox for `logic.code` (if applicable).

### Phase 6: Module Integration (Modular Monolith)

- [x] **Module Management**
  - [x] Add `enableAutomation` to `ModuleConfig`.
  - [x] Implement Graceful Degradation in `TriggerListener`.
  - [x] Implement Access Control based on Module Config.

### Phase 7: Advanced Integrations & Expansion

- [x] **Connectivity Nodes**
  - [x] Implement `action.http.request` (Generic API Connector).
  - [x] Implement `trigger.webhook` (Inbound Signals).
- [x] **Social & Content**
  - [x] Implement `action.social.publish` (Mock/Stub).
  - [x] Implement `action.ai.generate_image` (Mock/Stub).
- [x] **Template Library**
  - [x] Seed "Industry-Specific Templates" (Section 14).

## 7. Module Management & UI Integration (Modular Monolith Compliance)

### 7.1. Module Registration & Settings

To comply with the Modular Monolith architecture, the Workflow Engine must be a self-contained module that can be enabled or disabled via the Global Settings.

* **Module Path:** `src/modules/workflow-engine`
* **Settings Route:** `/admin/settings/modules` (Global toggle)
* **UI Route:** `/admin/workflow-engine` (The Builder Interface)

**Configuration Schema (`GlobalSettings`):**

```typescript
{
  modules: {
    workflowEngine: {
      enabled: boolean; // Master switch
      maxConcurrentExecutions: number;
      retentionDays: number; // How long to keep logs
    }
  }
}
```

### 7.2. Graceful Degradation (On/Off Logic)

The system must remain stable even if the Workflow Engine is disabled.

1. **Event Listeners:** The `TriggerListener` must check `GlobalSettings.modules.workflowEngine.enabled` before processing any event.
   * *If Disabled:* The listener returns immediately. No DB queries, no Queue jobs created.
2. **UI Visibility:**
   * The Sidebar Menu item "Automation" or "Workflows" is hidden if the module is disabled.
   * Accessing the route directly returns a 404 or "Feature Disabled" page.
3. **Dependency Isolation:** Other modules (CRM, Booking) emit events blindly (`eventBus.emit(...)`). They do **not** import or call Workflow Engine code directly. This ensures that turning off the engine breaks nothing in the core flows.

## 9. DETAILED COMPONENT SPECIFICATIONS (BA DEEP DIVE)

### 9.1. Node Registry & Data Contracts

This section defines the specific Inputs (Configuration) and Outputs (Context Data) for each node type.

#### A. Triggers (Start Nodes)

| Trigger Key                 | Name               | Config Fields (Input)                  | Context Output (`trigger.payload`)                            |
| :-------------------------- | :----------------- | :------------------------------------- | :-------------------------------------------------------------- |
| `event.booking.created`   | Booking Created    | None                                   | `{ bookingId, customerId, totalValue, services[], branchId }` |
| `event.booking.completed` | Booking Completed  | None                                   | `{ bookingId, customerId, finalAmount, rating }`              |
| `event.customer.birthday` | Customer Birthday  | `daysBefore` (number)                | `{ customerId, name, phone, email, birthDate }`               |
| `schedule.cron`           | Recurring Schedule | `cronExpression` (e.g., "0 9 * * *") | `{ executionTime }`                                           |

#### B. Logic Nodes (Control Flow)

| Node Type           | Config Fields                                                            | Logic Description                                                            |
| :------------------ | :----------------------------------------------------------------------- | :--------------------------------------------------------------------------- |
| `logic.condition` | `field` (string), `operator` (eq, gt, lt, contains), `value` (any) | Returns `true` or `false`. Engine follows the corresponding Edge handle. |
| `logic.delay`     | `duration` (number), `unit` (minutes, hours, days)                   | Puts job into `delayed` state in BullMQ. Resumes after timeout.            |
| `logic.switch`    | `cases` (array of conditions)                                          | Multi-branch routing.                                                        |

#### C. Action Nodes (Tasks)

| Action Key                       | Module    | Config Fields (UI Inputs)                                                  | Required Permissions          |
| :------------------------------- | :-------- | :------------------------------------------------------------------------- | :---------------------------- |
| `action.zns.send`              | Marketing | `templateId` (select), `phone` (variable), `params` (json map)       | `marketing.campaign.create` |
| `action.sms.send`              | Marketing | `content` (text), `phone` (variable)                                   | `marketing.campaign.create` |
| `action.crm.add_tag`           | CRM       | `tagId` (select), `customerId` (variable)                              | `crm.customer.update`       |
| `action.task.create`           | Service   | `assigneeId` (staff select), `title` (text), `dueDate` (date)        | `service.task.create`       |
| `action.ai.generate_content`   | AI        | `prompt` (text), `tone` (select), `format` (text/html)               | `ai.generate`               |
| `action.social.publish`        | Marketing | `channels` (array), `content` (text), `media` (url array)            | `social.post.create`        |
| `action.social.reply_review`   | Marketing | `reviewId` (string), `replyContent` (text)                             | `social.review.reply`       |
| `action.ad_tech.sync_audience` | Marketing | `platform` (fb/google), `audienceId` (string), `action` (add/remove) | `marketing.ads.manage`      |
| `action.ai.generate_image`     | AI Lab    | `prompt` (text), `style` (realistic/artistic), `refImage` (url)      | `ai.generate.image`         |
| `action.ai.analyze_sentiment`  | AI Lab    | `text` (string)                                                          | `ai.analyze`                |
| `action.scraper.crawl`         | Data      | `source` (hashtag/url), `limit` (number)                               | `data.crawl`                |

### 9.2. Data Structure Specifications

#### A. The Graph Schema (React Flow + Business Logic)

This is exactly what is stored in `Workflows.definition`.

```typescript
interface WorkflowDefinition {
  nodes: Array<{
    id: string; // e.g., "node_1"
    type: 'trigger' | 'action' | 'condition';
    position: { x: number; y: number }; // UI only
    data: {
      label: string;
      actionKey?: string; // e.g., "action.zns.send"
      config: Record<string, any>; // User inputs: { templateId: "TPL_01", phone: "{{trigger.phone}}" }
      retryPolicy?: { maxAttempts: number; backoff: number };
    };
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    sourceHandle?: 'true' | 'false' | null; // For branching
  }>;
}
```

#### B. Variable Interpolation System

The engine must support dynamic data injection using Handlebars-like syntax `{{ ... }}`.

* **Syntax:** `{{ source.path.to.value }}`
* **Sources:**
  * `trigger`: Data from the initial event.
  * `steps.<nodeId>.output`: Data returned by previous steps.
  * `global`: System constants (e.g., `global.shopName`).
* **Example:**
  * Config: `message: "Hello {{ trigger.payload.name }}, your booking is confirmed."`
  * Runtime: "Hello Lan, your booking is confirmed."

### 9.3. Engine Execution Logic (The Algorithm)

1. **Initialization:**

   * Receive Event -> Load Workflow -> Create `WorkflowExecution` (Status: `running`).
   * Initialize `Context` with `trigger` data.
   * Find Start Node -> Push to Queue.
2. **Step Processing (Worker):**

   * **Load:** Fetch `WorkflowExecution` and current Node.
   * **Interpolate:** Resolve variables in `node.data.config` using current `Context`.
   * **Execute:** Call the mapped function from `ActionRegistry`.
   * **Output:** Save result to `Context.steps[nodeId].output`.
3. **Navigation (Next Step):**

   * **Standard:** Find Edge where `source == currentNode.id`.
   * **Condition:** Evaluate logic -> Result is `true` or `false`. Find Edge where `source == currentNode.id` AND `sourceHandle == result`.
   * **Termination:** If no target node found -> Mark Execution as `completed`.

### 9.4. UI/UX Validation Rules (Builder)

To prevent broken workflows, the UI must enforce:

1. **Single Trigger:** Only one Trigger node allowed per workflow.
2. **No Orphans:** All nodes (except Trigger) must have an incoming connection.
3. **Configuration Check:** Prevent saving if required fields (e.g., Email Subject) are empty.
4. **Cycle Detection:** Prevent creating infinite loops (A -> B -> A).

## 10. AI Assistant Integration (Smart Automation)

### 10.1. Concept

Leveraging the existing **AI Assistant Module** (specifically Phase 5: Multi-Step Thinking & Phase 6: Function Calling), this feature allows admins to generate complex automation workflows using natural language.

### 10.2. Integration Architecture

```mermaid
graph TD
    User[Admin User] -->|1. Prompt: "Send SMS to VIPs on birthday"| AI_API[AI Assistant API]
  
    subgraph "AI Assistant Module"
        AI_API -->|2. Context Injection| Context[Node Registry + Schema]
        Context -->|3. Reasoning (o1-preview)| Thinking[Multi-Step Thinking]
        Thinking -->|4. JSON Generation| Generator[Workflow Generator]
    end
  
    Generator -->|5. Workflow Definition (JSON)| Builder[React Flow Builder]
    Builder -->|6. Review & Save| DB[(PayloadCMS)]
```

### 10.3. AI System Prompt Strategy

To ensure the AI generates valid, executable graphs, we use a specialized system prompt that leverages the **Multi-Step Thinking** capability (Phase 5) to plan the workflow before generating JSON.

**System Prompt Template:**

```text
You are an IVY Spa Automation Architect. Your goal is to convert natural language requests into valid Workflow JSON.

AVAILABLE NODES:
- Triggers: event.booking.created, event.customer.birthday, schedule.cron
- Actions: action.zns.send, action.sms.send, action.crm.add_tag
- Logic: logic.condition, logic.delay

RULES:
1. Always start with a Trigger node.
2. Ensure all nodes are connected via 'edges'.
3. Use 'logic.delay' for time waits (e.g., "wait 1 day").
4. Use '{{ trigger.payload.field }}' for dynamic data.
5. Output STRICT JSON matching the WorkflowDefinition interface.

EXAMPLE INPUT: "Send Zalo message when booking created"
EXAMPLE OUTPUT:
{
  "nodes": [
    { "id": "1", "type": "trigger", "data": { "actionKey": "event.booking.created" } },
    { "id": "2", "type": "action", "data": { "actionKey": "action.zns.send", "config": { "phone": "{{trigger.payload.customerPhone}}" } } }
  ],
  "edges": [
    { "id": "e1-2", "source": "1", "target": "2" }
  ]
}
```

### 10.4. Leveraging AI Module Features

1. **Multi-Step Thinking (Phase 5):** Used for complex requests (e.g., *"Create a retention flow that checks last visit date, waits 30 days, sends an SMS, then waits another 7 days and sends a discount if no booking"*). The AI plans the logic steps before generating the JSON.
2. **Function Calling (Phase 6):** The AI can query the database (e.g., `getServiceInfo`) to suggest correct IDs for services or templates during the generation process.
3. **Internal Data Protection:** The AI respects the same data access rules, ensuring it doesn't expose sensitive internal fields in the generated workflow configuration.

## 12. Social Media & Content Automation (Expansion)

### 12.1. Overview

This section details the integration of **Social Media Channels** (Facebook, Instagram, TikTok, Google Business Profile) and the **AI Assistant Writer** into the workflow engine. This allows for "Set and Forget" content marketing strategies.

### 12.2. AI Writer Node (`action.ai.generate_content`)

This node acts as a creative agent within the workflow. It uses the AI Module to generate text, hashtags, or scripts based on inputs.

* **Input Config:**
  * `prompt`: The core instruction (e.g., "Write a caption for a Hydrafacial promotion").
  * `context`: Data to include (e.g., `{{ trigger.payload.serviceName }}`).
  * `tone`: "Professional", "Fun", "Luxury", "Urgent".
  * `platform`: Optimizes output length/style for "Facebook", "Instagram", "TikTok".
* **Output:** `{{ steps.node_id.output.content }}`

### 12.3. Social Publishing Node (`action.social.publish`)

Handles the API connections to Meta (FB/Insta), TikTok, and Google.

* **Input Config:**
  * `channels`: `['facebook', 'instagram', 'gbm']`.
  * `content`: The text caption (usually from AI node).
  * `mediaUrls`: Array of image/video URLs (from Media Library or previous steps).
  * `scheduleTime`: Optional (if empty, posts immediately).

### 12.4. JSON Templates (Use Cases)

#### A. Use Case: Auto-Reply to Google Reviews (Reputation Management)

**Scenario:** When a 5-star review is received, wait 10 minutes, generate a personalized thank you note using AI, and reply automatically.

```json
{
  "name": "Auto-Reply 5-Star Reviews",
  "nodes": [
    {
      "id": "trigger",
      "type": "trigger",
      "data": { 
        "actionKey": "event.social.review_received",
        "label": "New Google Review"
      }
    },
    {
      "id": "check_rating",
      "type": "condition",
      "data": {
        "label": "Is 5 Stars?",
        "config": { "field": "{{trigger.payload.rating}}", "operator": "eq", "value": 5 }
      }
    },
    {
      "id": "wait_10m",
      "type": "action",
      "data": {
        "actionKey": "logic.delay",
        "config": { "duration": 10, "unit": "minutes" }
      }
    },
    {
      "id": "ai_write_reply",
      "type": "action",
      "data": {
        "actionKey": "action.ai.generate_content",
        "label": "AI Write Reply",
        "config": {
          "prompt": "Write a short, warm thank you response to this customer review. Mention we look forward to seeing them again.",
          "context": "Customer Name: {{trigger.payload.authorName}}, Review: {{trigger.payload.content}}",
          "tone": "Grateful"
        }
      }
    },
    {
      "id": "post_reply",
      "type": "action",
      "data": {
        "actionKey": "action.social.reply_review",
        "label": "Post to Google",
        "config": {
          "reviewId": "{{trigger.payload.id}}",
          "replyContent": "{{steps.ai_write_reply.output.content}}"
        }
      }
    }
  ],
  "edges": [
    { "id": "e1", "source": "trigger", "target": "check_rating" },
    { "id": "e2", "source": "check_rating", "target": "wait_10m", "sourceHandle": "true" },
    { "id": "e3", "source": "wait_10m", "target": "ai_write_reply" },
    { "id": "e4", "source": "ai_write_reply", "target": "post_reply" }
  ]
}
```

#### B. Use Case: "Content Machine" (Multi-Channel Posting)

**Scenario:** Every Monday at 9 AM, generate a "Tip of the Week" and post it to Facebook and Instagram.

```json
{
  "name": "Monday Skincare Tip",
  "nodes": [
    {
      "id": "trigger",
      "type": "trigger",
      "data": {
        "actionKey": "schedule.cron",
        "config": { "cronExpression": "0 9 * * 1" } // Every Monday 9AM
      }
    },
    {
      "id": "ai_generate_tip",
      "type": "action",
      "data": {
        "actionKey": "action.ai.generate_content",
        "label": "Generate Skincare Tip",
        "config": {
          "prompt": "Write a short, valuable skincare tip for the summer season. Include 3 relevant hashtags.",
          "tone": "Expert",
          "platform": "Instagram"
        }
      }
    },
    {
      "id": "human_approval_task",
      "type": "action",
      "data": {
        "actionKey": "action.task.create",
        "label": "Create Approval Task",
        "config": {
          "title": "Approve Monday Social Post",
          "description": "AI Generated Content: {{steps.ai_generate_tip.output.content}}",
          "assigneeId": "manager_01"
        }
      }
    },
    {
      "id": "publish_social",
      "type": "action",
      "data": {
        "actionKey": "action.social.publish",
        "label": "Publish to FB & Insta",
        "config": {
          "channels": ["facebook", "instagram"],
          "content": "{{steps.ai_generate_tip.output.content}}",
          "media": ["https://ivyspa.com/assets/generic-tip-bg.jpg"]
        }
      }
    }
  ],
  "edges": [
    { "id": "e1", "source": "trigger", "target": "ai_generate_tip" },
    { "id": "e2", "source": "ai_generate_tip", "target": "human_approval_task" },
    { "id": "e3", "source": "human_approval_task", "target": "publish_social" } 
    // Note: In real implementation, the task completion would trigger the next step via a webhook or callback
  ]
}
```

## 13. Advanced Marketing & GenAI Applications (New Proposals)

### 13.1. AdTech & Lifecycle Marketing

Integration with DMP (Data Management Platforms) and Ad Networks allows for precise targeting based on customer lifecycle events.

#### Use Case: "Win-Back" Churn Prevention

**Scenario:** When a customer enters the "At Risk" segment (no visit in 90 days), sync them to Facebook Custom Audience and send a high-value offer.

```json
{
  "name": "Churn Prevention Flow",
  "nodes": [
    {
      "id": "trigger",
      "type": "trigger",
      "data": { "actionKey": "event.customer.segment_changed", "config": { "toSegment": "at_risk_90_days" } }
    },
    {
      "id": "sync_fb_ads",
      "type": "action",
      "data": {
        "actionKey": "action.ad_tech.sync_audience",
        "label": "Add to FB Winback Audience",
        "config": {
          "platform": "facebook",
          "audienceId": "aud_winback_2025",
          "action": "add",
          "hashedEmail": "{{trigger.payload.emailHash}}"
        }
      }
    },
    {
      "id": "wait_2h",
      "type": "action",
      "data": { "actionKey": "logic.delay", "config": { "duration": 2, "unit": "hours" } }
    },
    {
      "id": "send_offer",
      "type": "action",
      "data": {
        "actionKey": "action.zns.send",
        "config": {
          "templateId": "ZNS_WINBACK_OFFER",
          "params": { "customer_name": "{{trigger.payload.name}}", "discount": "30%" }
        }
      }
    }
  ]
}
```

### 13.2. Reputation Management & Social Listening

Automated crawling and sentiment analysis to protect brand reputation.

#### Use Case: Negative Mention Alert

**Scenario:** Crawl TikTok for hashtag #IvySpaReviews. If a negative video is found, alert the Branch Manager immediately.

```json
{
  "name": "TikTok Sentiment Watchdog",
  "nodes": [
    {
      "id": "trigger",
      "type": "trigger",
      "data": { "actionKey": "schedule.cron", "config": { "cronExpression": "0 */4 * * *" } } // Every 4 hours
    },
    {
      "id": "crawl_tiktok",
      "type": "action",
      "data": {
        "actionKey": "action.scraper.crawl",
        "config": { "source": "tiktok_hashtag", "query": "IvySpaReviews", "limit": 20 }
      }
    },
    {
      "id": "analyze_sentiment",
      "type": "action",
      "data": {
        "actionKey": "action.ai.analyze_sentiment",
        "config": { "input": "{{steps.crawl_tiktok.output.posts}}" }
      }
    },
    {
      "id": "check_negative",
      "type": "condition",
      "data": {
        "config": { "field": "{{steps.analyze_sentiment.output.hasNegative}}", "operator": "eq", "value": true }
      }
    },
    {
      "id": "alert_manager",
      "type": "action",
      "data": {
        "actionKey": "action.task.create",
        "config": {
          "title": "URGENT: Negative TikTok Detected",
          "description": "Link: {{steps.analyze_sentiment.output.negativePostUrl}} - Summary: {{steps.analyze_sentiment.output.summary}}",
          "assigneeId": "role_branch_manager"
        }
      }
    }
  ]
}
```

### 13.3. GenAI Trends & Mini-Apps Backend

Using the Workflow Engine as the backend orchestrator for AI-powered features.

#### Use Case: "Trend Spotter" (Auto-Generate Content)

**Scenario:** Analyze current nail art trends on Pinterest/Instagram, generate new designs using AI, and save to Media Library for staff inspiration.

```json
{
  "name": "Weekly Nail Trend Generator",
  "nodes": [
    { "id": "trigger", "type": "trigger", "data": { "actionKey": "schedule.cron", "config": { "cronExpression": "0 8 * * 1" } } },
    {
      "id": "analyze_trends",
      "type": "action",
      "data": {
        "actionKey": "action.ai.generate_content",
        "config": {
          "prompt": "Analyze top 5 nail art trends for this month based on current fashion news. Output a list of visual descriptions.",
          "tone": "Analytical"
        }
      }
    },
    {
      "id": "gen_images",
      "type": "action",
      "data": {
        "actionKey": "action.ai.generate_image",
        "config": {
          "prompt": "Professional photography, nail art close up, {{steps.analyze_trends.output.content}}",
          "style": "Hyper-realistic",
          "count": 4
        }
      }
    },
    {
      "id": "save_to_gallery",
      "type": "action",
      "data": {
        "actionKey": "action.cms.create_draft",
        "config": {
          "collection": "media-library",
          "data": { "tags": ["ai-generated", "trends"], "url": "{{steps.gen_images.output.urls}}" }
        }
      }
    }
  ]
}
```

#### Use Case: Virtual Try-On (Mini-App Backend)

**Scenario:** Customer uploads a photo to "Try New Hair Color". The app triggers this workflow.

1. **Trigger:** `event.app.try_on_requested` (Payload: User Image URL, Desired Color).
2. **Action:** `action.ai.generate_image` (Using Image-to-Image + ControlNet).
3. **Action:** `action.notification.send_app_push` (Send result back to user).

## 14. Industry-Specific Workflow Templates (Marketplace Verticals)

To support the diverse verticals on the platform, we provide pre-built workflow templates tailored to specific business logic.

### 14.1. Med Spa & Clinics (High-Touch, Medical Focus)

**Pain Point:** Post-procedure care compliance and follow-up appointments.

#### Template: "Botox/Filler Aftercare & Follow-up"

* **Trigger:** `event.service.completed` (Service Category = Injectables)
* **Step 1 (Immediate):** Send "Aftercare Instructions" (Do not lie down for 4h, avoid alcohol).
* **Step 2 (Wait 24h):** AI Check-in SMS: "Hi {{name}}, how is the treated area feeling? Reply HELP if urgent."
* **Step 3 (Wait 13 Days):** Send Reminder: "It's been 2 weeks! Time to book your touch-up/review appointment."

### 14.2. Tattoo & Piercing (Deposit & Healing Focus)

**Pain Point:** No-shows and long-term healing tracking.

#### Template: "Deposit Chaser & Healing Journey"

* **Trigger:** `event.booking.created` (Status = Pending Deposit)
* **Step 1:** Send Payment Link (Zalo/SMS).
* **Step 2 (Wait 2 Hours):** Condition: Is Deposit Paid?
  * *If No:* Send "Your slot is about to be released" warning.
  * *If Yes:* Send "Design Consultation" form.
* **Step 3 (Post-Service + 30 Days):** Send "Healed Photo Request". "Show us your healed tattoo! Upload here for a 5% discount on your next piece."

### 14.3. Pet Care & Grooming (Proxy Booking)

**Pain Point:** Owners forget recurring grooming cycles; pets can't book themselves.

#### Template: "The Fluffy Reminder Cycle"

* **Trigger:** `event.service.completed` (Service = Full Grooming)
* **Step 1:** Calculate `next_due_date` based on breed (e.g., Poodle = 6 weeks, Husky = 8 weeks).
* **Step 2 (Wait `next_due_date` - 7 days):** Send SMS: "Hi {{owner_name}}, {{pet_name}} is probably looking a bit scruffy! Book their spa day here."

### 14.4. Fitness & Physiotherapy (Package & Progress)

**Pain Point:** Package expiration and drop-off in recovery plans.

#### Template: "Package Expiry Rescue"

* **Trigger:** `schedule.cron` (Daily check)
* **Step 1:** Find customers where `package_sessions_remaining < 2` OR `expiry_date < 7 days`.
* **Step 2:** AI Generate Content: "Write a motivating message encouraging them to renew to maintain their progress."
* **Step 3:** Send ZNS with "Renew Now" button.

### 14.5. AI Business Intelligence (Automated Reporting)

**Pain Point:** Owners spend hours compiling daily/weekly reports manually.

#### Template: "The Morning Briefing" (Daily CEO Report)

* **Trigger:** `schedule.cron` (Every day at 8:00 AM)
* **Step 1:** AI Function Call (`getTodayBookings`, `getYesterdayRevenue`, `getStaffPerformance`).
* **Step 2:** AI Analysis: "Analyze these metrics. Highlight top performing staff, revenue vs target, and any operational risks for today."
* **Step 3:** Send Email/Push to Owner: "Good morning! Here is your daily snapshot..."

#### Template: "Monthly Performance Deep Dive"

* **Trigger:** `schedule.cron` (1st of every month)
* **Step 1:** AI Function Call (`getMonthlyRevenue`, `getCustomerRetentionRate`, `getTopSellingServices`).
* **Step 2:** AI Analysis: "Compare this month vs last month. Identify growth trends and underperforming services. Suggest 3 strategic actions."
* **Step 3:** Generate PDF Report (using HTML template).
* **Step 4:** Email to Management Team.

### 14.6. Event & Anniversary Marketing (Automated Campaigns)

**Pain Point:** Missing opportunities to re-engage customers on special dates.

#### Template: "Customer Anniversary Celebration"

* **Trigger:** `schedule.cron` (Daily check)
* **Step 1:** Find customers where `first_visit_date` == `today - 1 year`.
* **Step 2:** AI Generate Content: "Write a warm 'Happy 1st Anniversary' message. Offer a free add-on service."
* **Step 3:** Send ZNS/SMS.
* **Step 4:** Create "Anniversary Gift" coupon in CRM.

#### Template: "Flash Sale: Rainy Day Special" (Weather Trigger)

* **Trigger:** `event.weather.changed` (Condition: Rain forecast > 80%)
* **Step 1:** Check Booking Capacity for today.
* **Step 2:** Condition: If `occupancy < 50%`.
* **Step 3:** Send Push Notification to local users: "Raining? Come relax! 20% off all massages today."

## 15. AI Mini-Apps Integration (Visual Intelligence)

These are specialized AI workflows that act as "Mini-Apps" embedded in the booking flow or showroom screens.

### 15.1. Virtual Try-On (Hair & Makeup)

* **Input:** Customer selfie + Selected Hairstyle/Lipstick Color.
* **Workflow:**
  1. **Upload:** User uploads photo via App/Web.
  2. **Process:** `action.ai.generate_image` (Inpainting/Face-swap model).
  3. **Output:** Return 3 variations of the look.
  4. **Conversion:** "Like this look? Book 'Hair Dye - Ash Gray' with Stylist Tuan."

### 15.2. AI Tattoo Generator

* **Input:** Text description (e.g., "Dragon wrapping around a sword, minimal style, blackwork").
* **Workflow:**
  1. **Prompting:** AI enhances the prompt for artistic style.
  2. **Generation:** Generate 4 draft concepts.
  3. **Booking:** "Book a consultation to refine this design."

### 15.3. Showroom/Clinic Decorator (Interior Design)

* **Use Case:** For B2B owners on the platform wanting to renovate.
* **Input:** Photo of current empty room + Style (e.g., "Zen Spa", "Industrial Barbershop").
* **Workflow:** AI redesigns the room overlaying furniture and decor.

## 16. Workflow Template Store (Marketplace)

Inspired by platforms like **n8n**, **Dify**, and **Dialogflow**, the Template Store serves as a library of pre-built automation flows. It allows users to "install" complex workflows in seconds rather than building from scratch.

### 16.1. Core Features

* **Categorized Library:** Browse by vertical (Spa, Salon, Clinic) or function (Marketing, Operations, Reporting).
* **One-Click Install:** Clones the template into the user's active workflows.
* **Setup Wizard:** Prompts the user to fill in required variables (e.g., "Select your ZNS Template ID", "Choose your Manager Email") immediately after installation.
* **Versioning:** Templates are versioned to ensure compatibility with engine updates.
* **Community vs. Official:** Distinction between IVY-verified templates and user-shared ones.

### 16.2. Data Schema (`workflow-templates`)

This collection stores the "blueprints".

```typescript
export const WorkflowTemplates: CollectionConfig = {
  slug: 'workflow-templates',
  admin: { useAsTitle: 'name', group: 'Automation' },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    { name: 'category', type: 'select', options: ['Marketing', 'Operations', 'Reporting', 'Customer Care'] },
    { name: 'industry', type: 'select', options: ['General', 'Spa', 'Clinic', 'Salon', 'Tattoo'] },
    { name: 'icon', type: 'upload', relationTo: 'media' },
    { 
      name: 'definition', 
      type: 'json', 
      required: true,
      admin: { description: 'The master graph definition' } 
    },
    {
      name: 'requiredConfig', // Variables user MUST fill on install
      type: 'array',
      fields: [
        { name: 'key', type: 'text' }, // e.g., "manager_email"
        { name: 'label', type: 'text' }, // e.g., "Manager Email Address"
        { name: 'type', type: 'select', options: ['text', 'email', 'select_staff', 'select_template'] }
      ]
    },
    { name: 'isOfficial', type: 'checkbox', defaultValue: false }
  ]
}
```

### 16.3. Installation Flow (The "Wizard")

1. **Browse:** User selects "Monday Skincare Tip" template.
2. **Preview:** Shows the graph structure and description.
3. **Configure:** A modal appears asking for `requiredConfig` fields (e.g., "Select Facebook Page", "Select Manager").
4. **Instantiate:** System creates a new document in `workflows` collection, injecting the user's config into the `definition`.
5. **Activate:** User is redirected to the editor to make final tweaks and turn it on.

## 17. Advanced Integration Nodes (n8n-parity)

To achieve the flexibility of platforms like **n8n** and **Dify**, the engine includes "Power Nodes" that allow connection to any external system, making the platform extensible beyond its internal modules.

### 17.1. HTTP Request Node (The Connector)

Allows the workflow to interact with any external API (e.g., MISA Accounting, Salesforce, Slack Webhooks).

* **Type:** `action.http.request`
* **Config Fields:**
  * `method`: GET, POST, PUT, DELETE.
  * `url`: Target endpoint (supports variables like `{{trigger.payload.url}}`).
  * `headers`: Key-value pairs (Authorization, Content-Type).
  * `body`: JSON payload builder.
* **Security:** Sensitive headers (API Keys) are stored in encrypted Vault, not plain text.

### 17.2. Webhook Trigger (Inbound Signals)

Allows external systems (Landing Pages, Forms, IoT Devices) to trigger workflows inside IVY Spa.

* **Type:** `trigger.webhook`
* **Config:**
  * `method`: POST/GET.
  * `auth`: None, Basic, or Header Token.
* **Output:** Generates a unique URL: `https://api.ivyspa.com/hooks/wf_{workflow_id}`.
* **Payload:** The JSON body sent to this URL becomes `{{trigger.payload}}`.

### 17.3. JavaScript Code Node (Data Transformation)

For complex logic that standard nodes can't handle (e.g., regex parsing, array mapping, math calculations).

* **Type:** `logic.code`
* **Config:** `code` (Textarea).
* **Execution Environment:** Sandboxed VM (using `vm2` or similar) to prevent access to system env/files.
* **Example:**
  ```javascript
  // Calculate tax
  const total = inputs.orderValue;
  return { 
    tax: total * 0.1,
    grandTotal: total * 1.1 
  };
  ```

## 19. SaaS Scalability & Multi-Tenancy Strategy

To transition this module from a single-tenant Modular Monolith to a multi-tenant SaaS platform, the following architectural safeguards must be implemented.

### 19.1. Compatibility Analysis

The Modular Monolith architecture defined in this document is **natively compatible** with a SaaS expansion. The transition does **not** require a rewrite, but rather an **enhancement** of the context layer:

* **Decoupling:** The Event Bus pattern ensures that the Engine doesn't know *who* triggered the event, only *what* happened. This makes adding a `tenantId` to the event envelope trivial.
* **Scalability:** The Job Queue (BullMQ) allows for horizontal scaling. As SaaS load increases, we simply spin up more Worker Nodes without changing the application logic.
* **Resource Efficiency:** Unlike Microservices which require overhead for every tenant/service, the Monolith allows sharing resources (DB connections, memory) while logically isolating data.

### 19.2. Strict Data Isolation (Tenant Context)

Every component must be tenant-aware to prevent data leaks.

* **Database:** All collections (`workflows`, `workflow-executions`, `workflow-templates`) must have a required `tenantId` field (indexed).
* **Event Bus:** The Event Emitter must enforce a strict schema:
  ```typescript
  interface SaaSEvent {
    tenantId: string; // CRITICAL
    name: string;     // e.g., 'booking.created'
    payload: any;
  }
  ```
* **Worker Context:** When a worker picks up a job, it must initialize a `TenantContext`. All subsequent DB queries (via PayloadCMS Local API) must inject `where: { tenant: context.tenantId }`.

### 19.3. The "Noisy Neighbor" Protection (Fair Queueing)

Prevents one heavy user from blocking the entire system for others.

* **Strategy:** Use **BullMQ Pro** (Groups) or implement a Round-Robin fetcher.
* **Implementation:**
  * Jobs are grouped by `tenantId`.
  * The worker fetches jobs in a round-robin fashion across groups, not just FIFO (First-In-First-Out).
  * **Rate Limiting:** Enforce limits per tenant (e.g., "Max 50 workflow steps per minute"). If exceeded, delay the next job for that tenant only.

### 19.4. Security Sandboxing (For Code Nodes)

In a SaaS environment, allowing users to run JavaScript (`logic.code`) is a high security risk.

* **Solution:** Do NOT run user code in the main Node.js process.
* **Architecture:**
  * Offload code execution to a **Serverless Function** (AWS Lambda / Cloudflare Workers) or an isolated **Micro-VM** (Firecracker).
  * The Main Worker sends input JSON -> Sandbox executes -> Returns output JSON.
  * Set strict timeouts (e.g., 500ms) and memory limits (128MB).

### 19.5. Monetization & Quotas

Turn the Workflow Engine into a revenue generator.

* **Tiered Limits:**
  * **Free Tier:** 5 Active Workflows, 100 Executions/month. No AI nodes.
  * **Pro Tier:** 50 Active Workflows, 10,000 Executions/month. Access to Webhooks.
  * **Enterprise:** Unlimited. Dedicated Queue.
* **Metering:** The `workflow-executions` collection serves as the ledger for billing usage.

## 20. References

* **Vercel Workflow Builder**: https://vercel.com/blog/workflow-builder-build-your-own-workflow-automation-platform
* **Template**: https://github.com/vercel-labs/workflow-builder-template
* **UseWorkflow**: https://useworkflow.dev/
* **n8n Templates**: https://n8n.io/workflows/
* **Dify App Templates**: https://marketplace.dify.ai/?language=en-US
