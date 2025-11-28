# 🔍 Module: Search System (Unified Global Search)

**Status:** Implemented & Verified
**Module Path:** `src/modules/search`
**Architecture:** Modular Monolith (Payload CMS + Next.js)

---

## 1. 🎯 Overview & Objectives

The **Search Module** provides a unified, high-performance search experience across the entire IVY Beauty & Spa platform. It serves two distinct contexts with different data visibility rules:

1.  **Public Website (Guest/Customer):**
    *   **Goal:** Discovery & Navigation.
    *   **Scope:** Public content only (Services, Products, Blogs, Staff).
    *   **UX:** Visual, fast, auto-complete, "Spotlight" style.

2.  **Management WebApp (Staff/Admin):**
    *   **Goal:** Operational Efficiency & Quick Access.
    *   **Scope:** All enterprise data (Customers, Bookings, Orders, EMR, Inventory).
    *   **UX:** Data-rich, keyboard-centric, actionable results.
    *   **Security:** Strictly enforced RBAC (Role-Based Access Control).

---

## 2. 🏗️ Architecture Design

### 2.1 Module Structure
We will implement a **Strategy Pattern** where different modules register their own "Search Providers". The Search Module acts as the aggregator.

```
src/modules/search/
├── api/                    # API Routes
│   └── search/route.ts     # GET /api/search?q=...&scope=...
├── components/             # UI Components
│   ├── GlobalSearch.tsx    # Main Modal (Client Component)
│   ├── SearchResult.tsx    # Result Item Renderer
│   └── SearchFilters.tsx   # Faceted Search UI
├── core/                   # Business Logic
│   ├── SearchEngine.ts     # Aggregator Logic
│   └── SearchRegistry.ts   # Provider Registration
├── providers/              # Search Strategies
│   ├── BaseSearchProvider.ts
│   ├── PublicContentProvider.ts
│   └── InternalDataProvider.ts
└── types/
    └── index.ts            # SearchResult, SearchQuery interfaces
```

### 2.2 Data Flow
1.  **User** types query in `GlobalSearch` UI.
2.  **Request** sent to `/api/search` with `query` and `context` (public/admin).
3.  **SearchEngine** identifies the user's Role via `src/modules/core/access`.
4.  **SearchEngine** dispatches the query to registered **SearchProviders** allowed for that role.
5.  **Providers** execute queries against their respective Payload Collections (using `payload.find`).
6.  **Results** are normalized, ranked, and returned to the UI.

---

## 3. 🛡️ RBAC & Permission Matrix (Search Scope)

The search system must strictly adhere to the **Least Privilege Principle**.

| Post Type / Collection | Public (Guest) | Receptionist | Therapist | Doctor | Branch Mgr | Super Mgr |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Public Content** | | | | | | |
| `posts` (Articles) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `services` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `products` (Retail) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `staff` (Public Profiles) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `locations` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `reviews` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `media` (Gallery) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `beauty_journeys` (Public) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Internal Operations** | | | | | | |
| `customers` (CRM) | ❌ | ✅ (Branch) | ❌ | ✅ (Medical) | ✅ (Branch) | ✅ (All) |
| `bookings` | ❌ | ✅ (Branch) | ✅ (Own) | ✅ (Branch) | ✅ (Branch) | ✅ (All) |
| `orders` (POS) | ❌ | ✅ (Branch) | ❌ | ❌ | ✅ (Branch) | ✅ (All) |
| `inventory` | ❌ | ✅ (View) | ❌ | ❌ | ✅ (Branch) | ✅ (All) |
| `medical_records` (EMR) | ❌ | ❌ | ❌ | ✅ (Full) | ❌ | ✅ (Audit) |
| `users` (Staff Internal) | ❌ | ✅ (Basic) | ✅ (Basic) | ✅ (Basic) | ✅ (Branch) | ✅ (All) |

**Key:**
*   ✅ (Branch): Can search only data belonging to their assigned branch.
*   ✅ (Own): Can search only data assigned to them.
*   ✅ (Medical): Can search patient medical history.

---

## 4. ⚙️ Configuration & Settings

### 4.1 Admin Settings (`/admin/settings/search`)
*   **Searchable Collections:** Toggle which collections are indexed.
*   **Weighting:** Assign priority (e.g., Services > Blogs).
*   **Synonyms:** Define aliases (e.g., "Acne" = "Mụn", "Facial" = "Chăm sóc da").
*   **Stop Words:** Words to ignore in search queries.

### 4.2 User Preferences
*   **Recent Searches:** Stored in `localStorage` (Public) or User Profile (Admin - Future).
*   **Favorite Filters:** Users can save default filters (e.g., "Only Products").

---

## 5. 🧩 Implementation Details

### 5.1 The `SearchProvider` Interface
Every module that wants to be searchable must implement this interface. We include `requiredPermission` to integrate with the RBAC module.

```typescript
interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  image?: string;
  url: string;
  type: 'service' | 'product' | 'customer' | 'booking' | 'article';
  score: number;
}

interface SearchProvider {
  name: string;
  collection: string;
  /**
   * The RBAC permission required to execute this search provider.
   * The SearchEngine will check this BEFORE calling the search() method.
   * Example: 'sales:orders:read' or 'crm:customers:read'
   */
  requiredPermission?: string;
  
  /**
   * Execute the search logic.
   * MUST pass `user` to payload.find() to enforce Row-Level Security.
   */
  search(query: string, user: User, context: 'public' | 'admin'): Promise<SearchResult[]>;
}
```

### 5.2 Example: `ServiceSearchProvider`
```typescript
export class ServiceSearchProvider implements SearchProvider {
  name = 'Services';
  collection = 'services';
  // Public data usually doesn't need a specific RBAC permission, 
  // or uses a generic 'public:content:read' if strictly managed.
  requiredPermission = undefined; 

  async search(query: string, user: User, context: 'public' | 'admin') {
    // 1. Build Payload Query
    const where: any = {
      or: [
        { 'name.vi': { like: query } },
        { 'name.en': { like: query } },
        { 'description.vi': { like: query } }
      ]
    };

    // 2. Execute
    // CRITICAL: Even for public search, we pass 'user' if available, 
    // but for truly public data, we might set overrideAccess: false 
    // to respect 'draft' status logic defined in the Collection Access.
    const docs = await payload.find({
      collection: 'services',
      where,
      limit: 5,
      user, // Pass user to respect access control (e.g. drafts only visible to admin)
      overrideAccess: false 
    });

    // 3. Normalize
    return docs.docs.map(doc => ({
      id: doc.id,
      title: doc.name.vi,
      subtitle: doc.category?.name?.vi,
      url: `/services/${doc.slug}`,
      type: 'service',
      score: 10 // Calculate relevance
    }));
  }
}
```

### 5.3 UI/UX Requirements
*   **Keyboard Navigation:** `ArrowUp`, `ArrowDown`, `Enter` to select.
*   **Shortcut:** `Ctrl+K` (Windows) / `Cmd+K` (Mac) to open.
*   **Grouping:** Results should be grouped by Category (e.g., "Services", "Customers").
*   **Highlighting:** Match terms should be highlighted in the results.
*   **Empty State:** Show "Popular Searches" or "Recent Views" when query is empty.

---

## 6. 📅 Roadmap

1.  **Phase 1: Foundation (Completed)**
    *   [x] Basic UI (`GlobalSearch.tsx`).
    *   [x] Static Data Integration.
    *   [x] Define `SearchProvider` interface.
    *   [x] Create `src/modules/search` structure.

2.  **Phase 2: Public Search API (Completed)**
    *   [x] Implement `ServiceSearchProvider`.
    *   [x] Implement `PostSearchProvider` (Blogs).
    *   [x] Create `/api/search` endpoint.
    *   [x] Connect UI to API.

3.  **Phase 3: Admin Search & RBAC (Completed)**
    *   [x] Implement `CustomerSearchProvider` (with Branch filter).
    *   [x] Implement `BookingSearchProvider`.
    *   [x] Integrate RBAC checks in `SearchEngine`.

4.  **Phase 4: Testing & QA (Completed)**
    *   [x] Automated Unit Tests (Jest).
    *   [x] RBAC Verification Tests.
    *   [x] Provider Isolation Tests.

5.  **Phase 5: Advanced Features (Future)**
    *   [ ] Search Analytics (What are users searching for?).
    *   [ ] Synonyms & Fuzzy Matching.
    *   [ ] Voice Search (Mobile).

---

## 7. 🔒 Security & Access Control Integration

To ensure the search system is secure and compliant with enterprise standards, we integrate deeply with PayloadCMS's security features.

### 7.1 PayloadCMS Access Control (Collection Level)
The search module **MUST NOT** bypass Payload's built-in access control.
*   **Mechanism:** When `SearchProvider` executes `payload.find()`, it **MUST** pass the `user` object (from the request) to the `req` parameter or rely on Payload's Local API default behavior if configured correctly.
*   **Enforcement:**
    ```typescript
    // ✅ CORRECT: Passing user context ensures Payload runs access control functions
    const results = await payload.find({
      collection: 'customers',
      where: { name: { like: query } },
      user: req.user, // CRITICAL: Pass the authenticated user
      overrideAccess: false // CRITICAL: Do not override unless absolutely necessary (e.g. public search)
    });
    ```
*   **Public Search:** For public collections (`services`, `posts`), `overrideAccess: false` works if the collection has `read: () => true`. If `read` is restricted, use `overrideAccess: true` **ONLY** for specific public fields.

### 7.2 Authentication & Context Isolation (Security Boundary)
The `context` parameter (`public` | `admin`) acts as a **hard security boundary**, ensuring that internal data is never exposed to the public interface, regardless of user session.

*   **Public Context (`context='public'`):**
    *   **Strict Provider Allowlist:** The Search Engine MUST use a separate registry or strict filter. Only providers explicitly allowed for public access (e.g., `ServiceSearchProvider`, `PostSearchProvider`) can be invoked.
    *   **Data Sanitization:** Providers must return a simplified `SearchResult` object, stripping any internal fields (e.g., `cost_price`, `internal_notes`).
    *   **Rate Limiting:** Apply strict rate limits (e.g., 60 req/min) to prevent DoS.

*   **Admin Context (`context='admin'`):**
    *   **Authentication Required:** The API MUST reject requests without a valid, active Session or JWT.
    *   **Full RBAC:** All registered providers are candidates, subject to RBAC checks (Layer 1) and Payload Access Control (Layer 2).
    *   **Audit Logging:** Search queries in this context should be logged for security auditing.

### 7.3 RBAC Integration (Role-Based Access Control)
We leverage the existing `Roles` collection and `checkPermission` logic to implement a **Defense-in-Depth** strategy.

**Layer 1: The Gatekeeper (SearchEngine)**
Before invoking any `SearchProvider`, the engine checks if the user has the `requiredPermission` defined by that provider.
*   **Purpose:** Prevents unnecessary database queries and ensures users don't even "attempt" to search modules they shouldn't access.
*   **Implementation:**
    ```typescript
    // src/modules/search/core/SearchEngine.ts
    import { checkPermission } from '@/modules/core/access';

    async function executeSearch(query, user) {
      const providers = registry.getProviders();
      const results = [];

      for (const provider of providers) {
        // 🛑 STOP: If provider requires permission and user doesn't have it -> SKIP
        if (provider.requiredPermission && !checkPermission(user, provider.requiredPermission)) {
          continue; 
        }
        
        // ✅ GO: Execute search
        const providerResults = await provider.search(query, user, 'admin');
        results.push(...providerResults);
      }
      return results;
    }
    ```

**Layer 2: The Filter (Payload Access Control)**
When `provider.search()` calls `payload.find()`, PayloadCMS applies its internal Access Control logic.
*   **Purpose:** Enforces Row-Level Security (RLS). Even if a user has permission to "search customers" (Layer 1), Layer 2 ensures they only see *their branch's* customers.
*   **Mechanism:** Payload automatically merges the Access Control `where` clause (e.g., `{ branch: { equals: user.branch } }`) with the search query.

**Conflict Resolution Strategy:**
To ensure smooth operation between RBAC and Payload Access Control:
1.  **Alignment:** The `requiredPermission` in the SearchProvider MUST align with the `read` permission of the underlying collection.
    *   *Example:* `CustomerSearchProvider` requires `crm:customers:read`. The `Customers` collection's `access.read` function should also check for `crm:customers:read` (or equivalent role logic).
2.  **No Bypass:** Never use `overrideAccess: true` in Admin context unless you are explicitly implementing a "Super Admin Override" feature.
3.  **Graceful Degradation:** If Layer 2 filters out all results (e.g., user has permission to search but no data matches their branch), the UI should simply show "No results found" rather than an error.

### 7.4 CSRF Protection
*   **Next.js API Routes:** Next.js API routes are generally safe from CSRF if using standard headers, but for state-changing actions (not search), we rely on Payload's CSRF settings.
*   **Search is Read-Only:** Since search is a `GET` request (or `POST` for complex queries), CSRF is less of a concern than XSS, but we ensure `serverURL` and `csrf` settings in `payload.config.ts` are respected.

### 7.5 Input Validation & Sanitization
*   **Sanitization:** All search queries must be sanitized to prevent NoSQL Injection.
    *   Escape special characters in Regex queries.
    *   Limit query length (max 100 chars).
*   **Validation:** Use Zod to validate the request schema.
    ```typescript
    const SearchSchema = z.object({
      query: z.string().min(1).max(100),
      context: z.enum(['public', 'admin']),
      types: z.array(z.string()).optional()
    });
    ```

---

## 8. 📂 Directory Structure & Code Templates

### 8.1 Recommended Directory Structure
```
src/modules/search/
├── api/
│   └── search/
│       └── route.ts           # Main API Endpoint
├── components/
│   ├── GlobalSearch.tsx       # UI Component
│   └── SearchResultItem.tsx   # UI Item
├── core/
│   ├── SearchEngine.ts        # Logic Aggregator
│   └── SearchRegistry.ts      # Provider Registry
├── permissions.ts             # RBAC Permissions Definition
├── providers/
│   ├── index.ts               # Export all providers
│   ├── ServiceSearchProvider.ts
│   └── PostSearchProvider.ts
└── types/
    └── index.ts               # Interfaces
```

### 8.2 Key File Templates

**`src/modules/search/permissions.ts`**
```typescript
export const SEARCH_PERMISSIONS = {
  SEARCH_EXECUTE: 'system:search:execute',
  SEARCH_CONFIGURE: 'system:search:configure',
} as const;
```

**`src/modules/search/types/index.ts`**
```typescript
import { User } from 'payload/generated-types';

export interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  image?: string;
  url: string;
  type: string;
  score: number;
}

export interface SearchProvider {
  name: string;
  collection: string;
  requiredPermission?: string;
  search(query: string, user: User | null, context: 'public' | 'admin'): Promise<SearchResult[]>;
}
```

**`src/modules/search/core/SearchRegistry.ts`**
```typescript
import { SearchProvider } from '../types';
import { ServiceSearchProvider } from '../providers/ServiceSearchProvider';

class SearchRegistry {
  private providers: SearchProvider[] = [];

  constructor() {
    // Register default providers
    this.register(new ServiceSearchProvider());
  }

  register(provider: SearchProvider) {
    this.providers.push(provider);
  }

  getProviders(): SearchProvider[] {
    return this.providers;
  }
}

export const searchRegistry = new SearchRegistry();
```

### 8.3 References & Documentation Links
For a complete understanding of the security model and role definitions, please refer to:

*   **Role Definitions & Matrix:** [ROLE-PERMISSION-MATRIX.md](../ROLE-PERMISSION-MATRIX.md)
    *   *Defines who can access what data (e.g., Branch Manager vs. Receptionist).*
*   **RBAC Architecture:** [RBAC-ARCHITECTURE-DESIGN.md](../RBAC-ARCHITECTURE-DESIGN.md)
    *   *Technical design of the permission system and how `checkPermission` works.*


