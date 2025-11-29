# 🚀 Enhanced Global Search Upgrade Plan (Semantic & Performance)

**Status:** Draft
**Target:** `src/modules/search`
**Objective:** Upgrade the current regex-based search to a smart, semantic, and high-performance search engine.

---

## 1. 🧠 Problem Analysis

### Current Limitations
1.  **Basic Matching:** Currently uses `like` (Regex), which is brittle.
    *   *Example:* Searching "mun" fails to find "mụn".
    *   *Example:* Searching "skin care" fails to find "chăm sóc da" (no semantic understanding).
2.  **Performance:** `like` queries often trigger full collection scans (O(n)), which is slow as data grows.
3.  **Sequential Execution:** Providers run one after another, increasing total latency.

### Goals
1.  **Unicode/Diacritic Handling:** "cafe" matches "café", "dưỡng" matches "duong".
2.  **Semantic Search:** Understand intent (e.g., "trị mụn" finds "Acne Treatment" services).
3.  **Speed:** Sub-100ms response times via Indexing, Parallelism, and Caching.

---

## 2. 🛠️ Phase 1: Text Processing & Logic Optimization (Immediate)

**Goal:** Improve accuracy without changing the database infrastructure.

### 2.1 Advanced Unicode Regex Generator
Instead of simple `like`, we generate a "smart regex" that tolerates Vietnamese accents.

*   **Logic:** Replace vowels with character classes.
    *   `a` → `[aàáạảãâầấậẩẫăằắặẳẵ]`
    *   `d` → `[dđ]`
*   **Implementation:** Create `src/modules/search/utils/textProcessor.ts`.

### 2.2 Stop Word Removal
Filter out noise words that dilute search quality.
*   **Vietnamese:** "của", "là", "những", "cái", "được"...
*   **English:** "the", "is", "at", "which", "on"...

### 2.3 Parallel Execution
Refactor `SearchEngine.ts` to execute providers concurrently.

```typescript
// BEFORE
for (const provider of providers) {
  const results = await provider.search(...); // Waits for each
}

// AFTER
const promises = providers.map(p => p.search(...));
const results = await Promise.all(promises); // Runs in parallel
```

---

## 3. 🤖 Phase 2: Semantic Search (Vector Search)

**Goal:** Implement "Meaning-based" search using MongoDB Atlas Vector Search.

### 3.1 Architecture
1.  **Embeddings Provider:** OpenAI `text-embedding-3-small` (Fast & Cheap) or local HuggingFace model.
2.  **Storage:** Add a `vector_index` field (array of numbers) to `Services`, `Posts`, `Products` collections.
3.  **Database:** MongoDB Atlas (Required for `$vectorSearch`).

### 3.2 Implementation Steps

#### Step A: Data Enrichment (Payload Hooks)
Create a `beforeChange` hook for searchable collections.
1.  Concatenate `title` + `description` + `tags`.
2.  Send text to OpenAI API to get Embedding Vector (1536 dimensions).
3.  Save vector to `vector_index` field.

#### Step B: Atlas Index Configuration
Create a Vector Search Index in MongoDB Atlas UI:
```json
{
  "fields": [
    {
      "type": "vector",
      "path": "vector_index",
      "numDimensions": 1536,
      "similarity": "cosine"
    }
  ]
}
```

#### Step C: Search Provider Update
Create `SemanticSearchProvider` that uses an Aggregation Pipeline instead of `find`.

```typescript
const pipeline = [
  {
    $vectorSearch: {
      index: "vector_index",
      path: "vector_index",
      queryVector: <embedding_of_user_query>,
      numCandidates: 100,
      limit: 10
    }
  },
  {
    $project: {
      title: 1,
      score: { $meta: "vectorSearchScore" }
    }
  }
];
```

---

## 4. ⚡ Phase 3: Performance Optimization

### 4.1 Caching Strategy
Implement a short-lived LRU Cache (Least Recently Used) for search results.
*   **Key:** `MD5(query + context + user_role)`
*   **TTL:** 5 minutes.
*   **Benefit:** Instant results for common queries like "facial", "booking".

### 4.2 Debouncing (Frontend)
Ensure the Frontend `GlobalSearch.tsx` debounces input by at least **300ms** to prevent flooding the API with partial queries (e.g., "f", "fa", "fac", "faci"...).

---

## 5. 📅 Implementation Roadmap

| Task | Complexity | Priority | Description |
| :--- | :---: | :---: | :--- |
| **1. Parallel Execution** | 🟢 Low | 🔥 High | Refactor `SearchEngine` to use `Promise.all`. |
| **2. Unicode Regex** | 🟢 Low | 🔥 High | Implement `textProcessor.ts` for better `like` matching. |
| **3. Stop Words** | 🟢 Low | 🔉 Med | Add stop word filtering to query parser. |
| **4. Vector Schema** | 🟡 Med | 🚀 Future | Add `vector_index` field to Collections. |
| **5. Embedding Hook** | 🟡 Med | 🚀 Future | Implement OpenAI embedding generation hook. |
| **6. Atlas Search** | 🔴 High | 🚀 Future | Configure Atlas Vector Search & Aggregation. |

---

## 6. 📝 Code Snippet: Advanced Unicode Regex (Immediate Win)

Use this to immediately improve the current `like` search without database changes.

```typescript
// src/modules/search/utils/textProcessor.ts

const VIETNAMESE_MAP: Record<string, string> = {
  'a': '[aàáạảãâầấậẩẫăằắặẳẵ]',
  'e': '[eèéẹẻẽêềếệểễ]',
  'i': '[iìíịỉĩ]',
  'o': '[oòóọỏõôồốộổỗơờớợởỡ]',
  'u': '[uùúụủũưừứựửữ]',
  'y': '[yỳýỵỷỹ]',
  'd': '[dđ]',
};

export function createFuzzyRegex(query: string): RegExp {
  const normalized = query.toLowerCase().trim();
  let regexStr = '';
  
  for (const char of normalized) {
    if (VIETNAMESE_MAP[char]) {
      regexStr += VIETNAMESE_MAP[char];
    } else {
      // Escape special regex chars
      regexStr += char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
  }
  
  return new RegExp(regexStr, 'i');
}
```
