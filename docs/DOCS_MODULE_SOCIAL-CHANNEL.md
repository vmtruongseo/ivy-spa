# MODULE ANALYSIS: SOCIAL CHANNELS & MARKETING HUB

## 1. Executive Summary

This document outlines the strategy to transform the IVY Beauty & Spa platform into a comprehensive **Marketing Hub** by integrating key social channels (Google Business, Facebook, Instagram, TikTok, Zalo). We are shifting from a traditional linear funnel to a **Customer Experience Flywheel** model, where customer satisfaction drives new acquisition through reputation and advocacy.


## 2. The Customer Experience Flywheel Model

Instead of a linear funnel (Awareness -> Conversion), we adopt the **Flywheel Model**: **Attract -> Engage -> Delight**. This model emphasizes that a delighted customer becomes a promoter, feeding back into the "Attract" phase via reviews and referrals.

### 2.1. Attract (Stranger -> Prospect)

*Goal: Earn attention without forcing it.*

* **Channels**: Social Ads (FB/TikTok), Google Maps (SEO), Content Marketing.
* **System Integration**:
  * **Ad Tech**: Sync "Lookalike Audiences" from high-value CRM segments.
  * **Content**: Schedule educational posts via `Social Planner`.

### 2.2. Engage (Prospect -> Customer)

*Goal: Build relationships and enable easy purchasing.*

* **Channels**: Messenger/Zalo Chat, Booking Widget, Mini App.
* **System Integration**:
  * **Unified Inbox**: Instant responses to inquiries.
  * **Booking Module**: Frictionless appointment setting.
  * **Retargeting**: Trigger ads for "Abandoned Cart" or "Viewed Service".

### 2.3. Delight (Customer -> Promoter)

*Goal: Create success and advocacy.*

* **Channels**: Post-service Care, Loyalty Program, Review Platforms.
* **System Integration**:
  * **Reputation Management**: Automated CSAT surveys and Review requests.
  * **Loyalty**: Birthday offers and "VIP" perks.
  * **Social Listening**: Monitor brand mentions and sentiment.

## 3. New Module: Brand Reputation Management

This module focuses on monitoring and improving the brand's public perception.

### 3.1. Features

1. **Social Listening**:
   * **Mentions**: Track `@IVYSpa` on Facebook, Instagram, TikTok.
   * **Hashtags**: Monitor `#IVYSpa`, `#TrietLongIVY` to find user-generated content (UGC).
   * **Sentiment Analysis**: Use AI to tag mentions as Positive, Neutral, or Negative.
2. **Review Aggregation**:
   * Centralized feed of reviews from Google, Facebook, and Website.
   * **Smart Reply**: AI-suggested responses for reviews (e.g., "Thank you for the 5 stars!").
3. **CSAT & NPS (Customer Satisfaction)**:
   * **Trigger**: 1 hour after checkout.
   * **Channel**: Zalo ZNS or SMS.
   * **Logic**:
     * Score 9-10 (Promoter): Redirect to Google Maps to leave a public review.
     * Score 1-6 (Detractor): Open a "Support Ticket" for the manager to resolve privately.

### 3.2. Schema Extension (`reputation-logs`)

```typescript
export const ReputationLogs: CollectionConfig = {
  slug: 'reputation-logs',
  fields: [
    { name: 'source', type: 'select', options: ['google', 'facebook', 'tiktok', 'csat'] },
    { name: 'type', type: 'select', options: ['review', 'mention', 'hashtag'] },
    { name: 'content', type: 'textarea' },
    { name: 'sentiment', type: 'select', options: ['positive', 'neutral', 'negative'] },
    { name: 'score', type: 'number', min: 1, max: 5 }, // For reviews/CSAT
    { name: 'author', type: 'group', fields: [ { name: 'name', type: 'text' }, { name: 'profileUrl', type: 'text' } ] },
    { name: 'status', type: 'select', options: ['new', 'replied', 'ignored'] }
  ]
}
```

## 4. New Module: Ad Tech & Audience Sync

This module bridges the gap between CRM data and Advertising Platforms.

### 4.1. Custom Audience Sync

*Goal: Target the right people with the right message.*

* **Sync Logic**:
  * **VIP Segment**: Sync to Facebook "Custom Audience" -> Create "Lookalike Audience" to find similar high-spenders.
  * **Churn Risk**: Sync users who haven't visited in 90 days -> Target with "Win-back" offers.
  * **Exclusion**: Exclude "Recent Bookers" from general ads to save budget.

### 4.2. Campaign Activation Triggers

*Goal: Automate ad spend based on business needs.*

* **Scenario A: Empty Slots**:
  * *Trigger*: If tomorrow's schedule is < 40% full.
  * *Action*: Activate "Flash Sale" Ad Set on Facebook/Instagram (Geotargeted 5km radius).
* **Scenario B: New Service Launch**:
  * *Trigger*: New Service added to "Medical" category.
  * *Action*: Sync "Medical Interest" CRM segment to Ad Platform.

## 5. Automation Engine Compatibility

To ensure seamless integration with the planned **Workflow Automation Engine** (see `DOCS_MODULE_WORKFLOW-ENGINE-SYSTEM.md`), all Social & Marketing modules must expose standardized **Triggers** and **Actions**.

### 5.1. Exposed Triggers (Events)

These events will be emitted to the Workflow Engine to start automation sequences.

| Event Name                  | Payload Data                            | Description                                       |
| :-------------------------- | :-------------------------------------- | :------------------------------------------------ |
| `social.review_received`  | `{ source, rating, content, author }` | Fired when a new review is detected.              |
| `social.mention_detected` | `{ platform, sentiment, postUrl }`    | Fired when the brand is tagged.                   |
| `ad_tech.lead_captured`   | `{ formId, fields, adId }`            | Fired when a Lead Form is submitted on FB/TikTok. |

### 5.2. Exposed Actions (Functions)

These functions can be called by the Workflow Engine as steps in a workflow.

| Action Key                       | Parameters                        | Description                             |
| :------------------------------- | :-------------------------------- | :-------------------------------------- |
| `social.reply_review`          | `{ reviewId, message }`         | Post a reply to a specific review.      |
| `social.send_message`          | `{ userId, message, platform }` | Send a DM via Messenger/Zalo.           |
| `ad_tech.add_to_audience`      | `{ userId, audienceId }`        | Add a CRM contact to a Custom Audience. |
| `ad_tech.remove_from_audience` | `{ userId, audienceId }`        | Remove a contact from an audience.      |

## 6. Technical Architecture & Data Flow

### 6.1. Unified Data Flow

```mermaid
graph TD
    subgraph "Flywheel: Attract"
        Ads[FB/TikTok Ads] -->|Traffic| Web[Website]
        Content[Social Posts] -->|Engagement| Social[Social Channels]
    end

    subgraph "Flywheel: Engage"
        Web -->|Booking| Order[Order System]
        Social -->|Message| Inbox[Unified Inbox]
        Order -->|Event| Pixel[CAPI Tracking]
    end

    subgraph "Flywheel: Delight"
        Order -->|Trigger| CSAT[CSAT Survey]
        CSAT -->|High Score| GMB[Google Review]
        CSAT -->|Low Score| Ticket[Support Ticket]
        Social -->|Mention| Listen[Social Listening]
    end

    subgraph "Feedback Loop"
        CRM[CRM Segments] -->|Sync| Audience[Ad Custom Audience]
        Listen -->|Sentiment| Dashboard[Reputation Dashboard]
    end
```

## 6. Implementation Roadmap

### Phase 1: Foundation & Tracking (Weeks 1-2)

* [X] **Settings**: Create UI for API Keys (GMB, FB, Twilio done).
* [ ] **Tracking**: Implement Meta CAPI and TikTok Events API.
* [X] **Zalo**: Add Zalo OA credentials.

### Phase 2: Unified Inbox & Engagement (Weeks 3-4)

* [X] **Webhooks**: Receive messages from FB/Zalo.
* [X] **Inbox UI**: Handle external chats.

### Phase 3: Reputation & Delight (Weeks 5-6)

* [X] **Reputation Module**: Create `reputation-logs` collection.
* [X] **GMB Integration**: Fetch/Reply to reviews.
* [X] **CSAT Workflow**: Implement "Survey -> Review Redirect" logic.

### Phase 4: Ad Tech & Growth (Weeks 7-8)

* [ ] **Audience Sync**: Implement cron job to sync CRM segments to Meta Audiences.
* [ ] **Social Planner**: Schedule posts.
* [ ] **Social Listening**: Basic hashtag tracking via APIs.

## 7. Security & Compliance

* **Token Management**: Encrypted storage for all API keys.
* **PII Hashing**: SHA-256 hashing for all customer data sent to Ad Platforms.
* **Consent**: Strict adherence to `marketingConsent` flags.

## 8. Document Referral:

**Link document:**

### **Facebook** :

*   **General Documentation**: https://developers.facebook.com/docs/
*   **Features Reference**: https://developers.facebook.com/docs/features-reference?locale=vi_VN
*   **Graph API (Page Feed)**: https://developers.facebook.com/docs/graph-api/reference/v24.0/page/feed
*   **Marketing API (Ads)**: https://developers.facebook.com/docs/marketing-apis/
*   **Conversions API (CAPI)**: https://developers.facebook.com/docs/marketing-api/conversions-api/

### **Google API Explorer**:

*   **API Explorer**: https://developers.google.com/apis-explorer?hl=vi
*   **Node.js Client Library**: https://github.com/googleapis/google-api-nodejs-client
    *   *Google's officially supported Node.js client library for accessing Google APIs. Support for authorization and authentication with OAuth 2.0, API Keys and JWT (Service Tokens) is included.*

**Google Ads API**: 

*   **Overview**: https://developers.google.com/google-ads/api
*   **RPC Reference (v22)**: https://developers.google.com/google-ads/api/reference/rpc/v22/overview

### **TikTok**

*   **Business API Portal**: https://business-api.tiktok.com/portal/docs
*   **Marketing API**: https://ads.tiktok.com/marketing_api/docs
*   **Events API**: https://ads.tiktok.com/marketing_api/docs?id=1740582533387266

### **Zalo**

*   **Zalo Developers Docs**: https://developers.zalo.me/docs
*   **Zalo Official Account API**: https://developers.zalo.me/docs/api/official-account-api
*   **ZNS (Zalo Notification Service)**: https://developers.zalo.me/docs/api/zns-api
