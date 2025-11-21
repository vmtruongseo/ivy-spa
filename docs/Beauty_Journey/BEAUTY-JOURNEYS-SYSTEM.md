# Beauty Journeys System - Comprehensive Analysis & Implementation Plan

**Document Version:** 1.0  
**Date:** November 14, 2025  
**Status:** Phase 3 Implementation Ready

---

## 📋 Executive Summary

**Beauty Journeys** is an aggregation/collection layer that presents customer transformation stories by combining multiple reviews and testimonials in a chronological timeline format. It is NOT a standalone content type but a **presentation layer** over existing content.

### Key Characteristics
- **Purpose:** Showcase complete customer transformation journeys (3-6 months)
- **Architecture:** Aggregation layer linking existing reviews + testimonials
- **UI Pattern:** Timeline-based modal with expandable phases + stacked modals
- **Data Source:** References existing review and testimonial content via foreign keys

---

## 🎯 System Architecture

### Content Type Hierarchy

```
┌─────────────────────────────────────────┐
│         BEAUTY JOURNEYS                 │
│      (Aggregation/Collection)           │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │   Journey Timeline Phases       │   │
│  │   (Month 1-2, 3-4, 5-6)        │   │
│  │                                 │   │
│  │   ┌──────────┐   ┌──────────┐  │   │
│  │   │ Reviews  │   │Testimon- │  │   │
│  │   │          │   │  ials    │  │   │
│  │   └──────────┘   └──────────┘  │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

### Menu Structure Integration

**Current Menu (Review Khách Hàng section):**
1. ✅ **Đánh giá dịch vụ** (Service Reviews) → `/reviews.html`
2. ❌ **Hành trình làm đẹp** (Beauty Journeys) → `/reviews.html#stories` (MISSING)
3. ✅ **Câu chuyện khách hàng** (Customer Stories) → `/reviews.html#testimonials`

**Implementation:** Add 3rd tab to `reviews.html` with hash routing for `#stories`

---

## 🗄️ Database Schema Design

### Table Structure (5 Tables)

#### 1. `customers` Table
```sql
CREATE TABLE customers (
    customer_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    phone VARCHAR(20),
    email VARCHAR(255),
    membership_tier ENUM('Standard', 'Premium', 'VIP') DEFAULT 'Standard',
    total_spent DECIMAL(10,2) DEFAULT 0,
    join_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_visit DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_membership (membership_tier)
);
```

#### 2. `reviews` Table (UPDATED with journey_id)
```sql
CREATE TABLE reviews (
    review_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    journey_id INT NULL, -- FOREIGN KEY to beauty_journeys
    service_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title VARCHAR(255),
    content TEXT NOT NULL,
    photos JSON, -- Array of photo URLs
    verified BOOLEAN DEFAULT FALSE,
    helpful_count INT DEFAULT 0,
    ivy_response TEXT,
    review_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (journey_id) REFERENCES beauty_journeys(journey_id) ON DELETE SET NULL,
    INDEX idx_journey (journey_id),
    INDEX idx_customer (customer_id),
    INDEX idx_rating (rating)
);
```

#### 3. `testimonials` Table (UPDATED with journey_id)
```sql
CREATE TABLE testimonials (
    testimonial_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    journey_id INT NULL, -- FOREIGN KEY to beauty_journeys
    service_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    story TEXT NOT NULL,
    video_url VARCHAR(500),
    before_photos JSON, -- Array of URLs
    after_photos JSON, -- Array of URLs
    treatment_duration VARCHAR(100),
    treatment_cost DECIMAL(10,2),
    satisfaction_ratings JSON, -- {service: 5, results: 5, staff: 5, facility: 5}
    featured BOOLEAN DEFAULT FALSE,
    likes_count INT DEFAULT 0,
    shares_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (journey_id) REFERENCES beauty_journeys(journey_id) ON DELETE SET NULL,
    INDEX idx_journey (journey_id),
    INDEX idx_customer (customer_id),
    INDEX idx_featured (featured)
);
```

#### 4. `beauty_journeys` Table (NEW - Core Journey Metadata)
```sql
CREATE TABLE beauty_journeys (
    journey_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    title VARCHAR(255) NOT NULL, -- "Hành trình trẻ hóa da của chị Hương"
    summary TEXT, -- Brief overview
    start_date DATE NOT NULL,
    end_date DATE,
    duration_months INT, -- Calculated: 3-6 months typical
    total_treatments INT DEFAULT 0,
    total_investment DECIMAL(10,2) DEFAULT 0,
    key_results JSON, -- ["Giảm nám 80%", "Da sáng mịn", "Tự tin hơn"]
    expert_name VARCHAR(255), -- Assigned beautician/doctor
    expert_avatar VARCHAR(500),
    featured BOOLEAN DEFAULT FALSE,
    status ENUM('In Progress', 'Completed', 'Archived') DEFAULT 'In Progress',
    views_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE,
    INDEX idx_customer (customer_id),
    INDEX idx_status (status),
    INDEX idx_featured (featured)
);
```

#### 5. `journey_timeline` Table (NEW - Phase Organization)
```sql
CREATE TABLE journey_timeline (
    timeline_id INT PRIMARY KEY AUTO_INCREMENT,
    journey_id INT NOT NULL,
    phase_number INT NOT NULL, -- 1, 2, 3
    phase_title VARCHAR(255) NOT NULL, -- "Tháng 1-2: Điều trị nám sâu"
    phase_description TEXT,
    start_date DATE NOT NULL,
    end_date DATE,
    services JSON, -- Array of service_ids treated in this phase
    goals TEXT, -- What this phase aims to achieve
    results_achieved TEXT, -- Actual outcomes
    photos JSON, -- Progress photos for this phase
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (journey_id) REFERENCES beauty_journeys(journey_id) ON DELETE CASCADE,
    INDEX idx_journey (journey_id),
    INDEX idx_phase (journey_id, phase_number),
    UNIQUE KEY unique_phase (journey_id, phase_number)
);
```

---

## 🔌 REST API Endpoints

### 1. GET `/api/beauty-journeys`
**Purpose:** List all beauty journeys with pagination and filters

**Query Parameters:**
- `page` (int, default: 1)
- `per_page` (int, default: 12, max: 50)
- `status` (string: 'In Progress' | 'Completed' | 'Archived')
- `featured` (boolean)
- `customer_id` (int)

**Response:**
```json
{
  "success": true,
  "data": {
    "journeys": [
      {
        "journey_id": 1,
        "customer": {
          "customer_id": 23,
          "name": "Chị Minh Hương",
          "avatar_url": "/images/customers/avatar-23.jpg",
          "membership_tier": "Premium"
        },
        "title": "Hành trình trẻ hóa da 6 tháng",
        "summary": "Từ da nám sạm đến sáng mịn rạng rỡ",
        "duration_months": 6,
        "total_treatments": 12,
        "key_results": ["Giảm nám 80%", "Da sáng đều màu", "Tự tin không makeup"],
        "status": "Completed",
        "featured": true,
        "stats": {
          "reviews_count": 4,
          "testimonials_count": 2,
          "photos_count": 18
        }
      }
    ],
    "pagination": {
      "current_page": 1,
      "per_page": 12,
      "total_journeys": 48,
      "total_pages": 4
    }
  }
}
```

### 2. GET `/api/beauty-journeys/{journey_id}`
**Purpose:** Get full journey details with timeline phases and linked content

**Response:**
```json
{
  "success": true,
  "data": {
    "journey_id": 1,
    "customer": {
      "customer_id": 23,
      "name": "Chị Minh Hương",
      "avatar_url": "/images/customers/avatar-23.jpg",
      "membership_tier": "Premium",
      "total_spent": 45000000
    },
    "title": "Hành trình trẻ hóa da 6 tháng",
    "summary": "Chị Hương đến IVY với làn da nám sạm...",
    "start_date": "2025-01-15",
    "end_date": "2025-07-15",
    "duration_months": 6,
    "total_treatments": 12,
    "total_investment": 35000000,
    "key_results": ["Giảm nám 80%", "Da sáng đều màu", "Tự tin không makeup"],
    "expert": {
      "name": "Chuyên gia Linh",
      "avatar": "/images/experts/linh.jpg",
      "title": "Dermatologist"
    },
    "timeline": [
      {
        "phase_number": 1,
        "phase_title": "Tháng 1-2: Điều trị nám sâu",
        "phase_description": "Tập trung làm sạch sâu và điều trị nám...",
        "start_date": "2025-01-15",
        "end_date": "2025-03-15",
        "goals": "Giảm 40% độ sẫm của nám",
        "results_achieved": "Nám giảm 45%, da đều màu hơn",
        "photos": ["/images/journey-1/phase-1-week-1.jpg", "..."],
        "reviews": [
          {
            "review_id": 45,
            "service_id": 3,
            "service_name": "Trị nám Laser Toning",
            "rating": 5,
            "title": "Hiệu quả rõ rệt sau 2 tuần",
            "content": "Da tôi đã sáng lên đáng kể...",
            "photos": ["..."],
            "review_date": "2025-02-01"
          }
        ],
        "testimonials": []
      },
      {
        "phase_number": 2,
        "phase_title": "Tháng 3-4: Dưỡng sáng và phục hồi",
        "reviews": [/* ... */],
        "testimonials": [
          {
            "testimonial_id": 12,
            "title": "3 tháng thay đổi ngoạn mục",
            "story": "Sau 3 tháng điều trị...",
            "before_photos": ["..."],
            "after_photos": ["..."],
            "satisfaction_ratings": {
              "service": 5,
              "results": 5,
              "staff": 5,
              "facility": 5
            }
          }
        ]
      }
    ],
    "stats": {
      "total_reviews": 4,
      "total_testimonials": 2,
      "total_photos": 18,
      "average_rating": 4.8
    }
  }
}
```

### 3. POST `/api/beauty-journeys`
**Purpose:** Create new beauty journey (admin/CMS only)

**Request Body:**
```json
{
  "customer_id": 23,
  "title": "Hành trình trẻ hóa da 6 tháng",
  "summary": "...",
  "start_date": "2025-01-15",
  "expert_name": "Chuyên gia Linh",
  "featured": true
}
```

### 4. POST `/api/beauty-journeys/{journey_id}/link-review`
**Purpose:** Link existing review to journey phase

**Request Body:**
```json
{
  "review_id": 45,
  "phase_number": 1
}
```

### 5. POST `/api/beauty-journeys/{journey_id}/link-testimonial`
**Purpose:** Link existing testimonial to journey phase

### 6. POST `/api/beauty-journeys/auto-create`
**Purpose:** Auto-generate journey from customer's existing reviews

**Request Body:**
```json
{
  "customer_id": 23,
  "review_ids": [45, 48, 51, 54],
  "testimonial_ids": [12, 15]
}
```

---

## 🎨 Stacking Animation Analysis (from brand-story.html)

### Technical Breakdown

**Core CSS Technique:**
```css
.timeline-item {
    position: sticky;
    top: 80px; /* Base sticky position */
    margin-bottom: 32px; /* Space to show previous card header */
    will-change: transform, opacity;
    z-index: 1;
}

/* Progressive stacking with z-index inversion */
.timeline-item:nth-child(1) { top: 80px;  z-index: 1; }
.timeline-item:nth-child(2) { top: 200px; z-index: 2; } /* +120px offset */
.timeline-item:nth-child(3) { top: 320px; z-index: 3; } /* +120px offset */
.timeline-item:nth-child(4) { top: 440px; z-index: 4; }
.timeline-item:nth-child(5) { top: 560px; z-index: 5; }
```

**Key Principles:**
1. **Sticky Positioning:** Each card sticks at progressively lower positions
2. **Z-Index Layering:** Newer cards (higher numbers) stack ON TOP of older cards
3. **Offset Calculation:** 120px offset shows ~110px of previous card header (icon + title)
4. **Smooth Transitions:** `will-change` optimization + cubic-bezier easing
5. **Hover Effects:** Cards lift on hover with increased shadow

**Mobile Adaptation:**
```css
@media (max-width: 768px) {
    .timeline-item:nth-child(1) { top: 80px; }
    .timeline-item:nth-child(2) { 
        top: 160px; /* Reduced offset: 80px */
        transform: translateY(0) scale(0.99); /* Slight scale down */
    }
    .timeline-item:nth-child(3) { 
        top: 240px; 
        transform: scale(0.98); 
    }
}
```

**Visual Result:**
- Desktop: Shows 110px of each previous card (4-5 cards visible)
- Mobile: Shows 60-80px of previous cards (tighter stack, scale effect)
- Last card: Always fully visible with `margin-bottom: 0`

---

## 💎 Phase 3: Frontend Components Implementation

### Component Inventory (7 Files to Create)

1. **`components/reviews/beauty-journeys-grid.html`** - Journey cards grid display
2. **`components/reviews/beauty-journey-detail-modal.html`** - Journey timeline modal
3. **`components/reviews/journey-timeline-phase.html`** - Individual phase component
4. **`components/reviews/journey-badge.html`** - Badge for linked reviews/testimonials
5. **`assets/data/beauty-journeys.json`** - Sample journey data (10 journeys)
6. **`reviews.html`** (UPDATE) - Add Beauty Journeys tab with hash routing
7. **`Website/docs/BEAUTY-JOURNEYS-UI-GUIDE.md`** - UI component documentation

---

## 🎯 UI/UX Design Specifications

### Journey Card Design (Grid Item)

**Dimensions:**
- Desktop: 380px width, auto height
- Tablet: 340px width
- Mobile: 100% width, min 320px

**Structure:**
```
┌─────────────────────────────────────┐
│  [Customer Avatar]                  │
│  Chị Minh Hương • Premium          │
│  ───────────────────────────────   │
│  Hành trình trẻ hóa da 6 tháng    │
│  Từ da nám sạm đến sáng mịn...    │
│                                     │
│  🎯 6 tháng  💎 12 liệu trình      │
│  ⭐ 4.8 (4 reviews)                │
│                                     │
│  [Progress Photo Gallery - 3 imgs] │
│                                     │
│  ✨ Giảm nám 80%                   │
│  ✨ Da sáng đều màu                │
│                                     │
│  [Xem hành trình đầy đủ →]        │
└─────────────────────────────────────┘
```

**Brand Compliance:**
- **Background:** White (#FFFAFB) with 2px border `rgba(43, 44, 40, 0.08)`
- **Hover:** Tiffany Blue border `rgba(10, 186, 181, 0.3)` + lift `translateY(-8px)`
- **Typography:**
  - Title: `font-playfair`, 22px, bold
  - Body: `font-futura`, 15px, weight ≤400
  - Labels: `font-montserrat`, 13px, semibold
- **Icons:** Material Icons, 20px, Tiffany Blue (#0ABAB5)
- **Featured Badge:** Gold gradient (#BF9850) with shimmer

### Journey Detail Modal Design

**Modal Specifications:**
- **Max Width:** 1000px (wider than review/testimonial modals)
- **Height:** 90vh with scroll
- **Backdrop:** `rgba(43, 44, 40, 0.85)` dark overlay

**Header Section:**
```
┌──────────────────────────────────────────────────────┐
│  [Close X]                                            │
│                                                       │
│  [Avatar]  Chị Minh Hương                           │
│            Khách hàng Premium • Đã hoàn thành        │
│                                                       │
│  Hành trình trẻ hóa da 6 tháng                      │
│  15/01/2025 - 15/07/2025 • 6 tháng • 12 liệu trình  │
│                                                       │
│  Từ da nám sạm đến sáng mịn rạng rỡ, tự tin không   │
│  cần makeup. Hành trình thay đổi cuộc đời chị Hương │
│                                                       │
│  🎯 Giảm nám 80%  ✨ Da sáng đều  💖 Tự tin hơn     │
└──────────────────────────────────────────────────────┘
```

**Timeline Phases (Stacking Animation):**
```
┌─────────────────────────────────────┐
│ 📅 THÁNG 1-2: Điều trị nám sâu     │ ← Sticky top: 100px
│ 15/01 - 15/03/2025                  │   z-index: 3
│ ─────────────────────────────────── │
│ [Expandable content]                │
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│ 🌟 THÁNG 3-4: Dưỡng sáng           │ ← Sticky top: 240px
│ 15/03 - 15/05/2025                  │   z-index: 2
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│ 💎 THÁNG 5-6: Hoàn thiện           │ ← Sticky top: 380px
│ 15/05 - 15/07/2025                  │   z-index: 1
└─────────────────────────────────────┘
```

**Phase Expansion:**
When clicked, phase expands to show:
- Phase description + goals
- Progress photos grid (before → during → after)
- Linked reviews (mini cards) → Click to open review modal
- Linked testimonials (mini cards) → Click to open testimonial modal
- Results achieved summary

**Stacked Modal Pattern:**
```
Journey Modal (z-index: 10000)
  └─> Review Detail Modal (z-index: 10001)  ← Opens on top
      ← Close returns to Journey Modal
```

---

## 📊 Sample Data Structure

### beauty-journeys.json Schema (Version 2.0 - UGC Flow)

**Version History:**
- v1.0 (Nov 14, 2025): Initial structure with basic journey data
- v2.0 (Nov 14, 2025): Added UGC flow with relational linking

**New Fields in v2.0:**
- `category_id`: Links to services.json categories
- `primary_service_ids`: Array of main service IDs
- `customer.location_id`: Links to locations.json
- `expert.staff_id`: Links to staff.json
- `timeline[].service_ids`: Services per phase
- `timeline[].review_ids`: Linked reviews per phase
- `timeline[].testimonial_ids`: Placeholder for future
- `metadata`: Documentation of relationships

```json
{
  "journeys": [
    {
      "journey_id": 1,
      "customer": {
        "customer_id": 23,
        "name": "Chị Minh Hương",
        "avatar": "/images/customers/avatar-23.jpg",
        "membership_tier": "Premium"
      },
      "title": "Hành trình trẻ hóa da 6 tháng",
      "summary": "Từ da nám sạm đến sáng mịn rạng rỡ, tự tin không cần makeup",
      "start_date": "2025-01-15",
      "end_date": "2025-07-15",
      "duration_months": 6,
      "total_treatments": 12,
      "total_investment": 35000000,
      "key_results": [
        "Giảm nám 80%",
        "Da sáng đều màu",
        "Tự tin không makeup"
      ],
      "expert": {
        "name": "Chuyên gia Linh",
        "avatar": "/images/experts/linh.jpg",
        "title": "Dermatologist"
      },
      "status": "Completed",
      "featured": true,
      "cover_photos": [
        "/images/journey-1/cover-1.jpg",
        "/images/journey-1/cover-2.jpg",
        "/images/journey-1/cover-3.jpg"
      ],
      "timeline": [
        {
          "phase_number": 1,
          "phase_title": "Tháng 1-2: Điều trị nám sâu",
          "phase_icon": "medical_services",
          "start_date": "2025-01-15",
          "end_date": "2025-03-15",
          "description": "Tập trung làm sạch sâu và điều trị nám bằng công nghệ Laser Toning kết hợp serum đặc trị.",
          "goals": "Giảm 40% độ sẫm của nám, cải thiện kết cấu da",
          "results_achieved": "Nám giảm 45%, da đều màu hơn, mịn màng",
          "photos": [
            "/images/journey-1/phase-1-week-1.jpg",
            "/images/journey-1/phase-1-week-4.jpg",
            "/images/journey-1/phase-1-week-8.jpg"
          ],
          "review_ids": [45, 48],
          "testimonial_ids": []
        },
        {
          "phase_number": 2,
          "phase_title": "Tháng 3-4: Dưỡng sáng và phục hồi",
          "phase_icon": "spa",
          "start_date": "2025-03-15",
          "end_date": "2025-05-15",
          "description": "Liệu trình dưỡng sáng chuyên sâu với mặt nạ Vitamin C và massage trẻ hóa.",
          "goals": "Da sáng lên 3 tones, giảm thâm nám còn lại",
          "results_achieved": "Da sáng rõ rệt, căng mịn, tươi trẻ",
          "photos": ["..."],
          "review_ids": [51],
          "testimonial_ids": [12]
        },
        {
          "phase_number": 3,
          "phase_title": "Tháng 5-6: Hoàn thiện và duy trì",
          "phase_icon": "auto_awesome",
          "start_date": "2025-05-15",
          "end_date": "2025-07-15",
          "description": "Liệu trình hoàn thiện với công nghệ LED Therapy và chăm sóc tại nhà.",
          "goals": "Duy trì kết quả, da khỏe đẹp lâu dài",
          "results_achieved": "Da đạt trạng thái tốt nhất, tự tin không makeup",
          "photos": ["..."],
          "review_ids": [54],
          "testimonial_ids": [15]
        }
      ],
      "stats": {
        "total_reviews": 4,
        "total_testimonials": 2,
        "average_rating": 4.8,
        "total_photos": 18,
        "views_count": 1247
      }
    }
  ]
}
```

---

## 🔧 WordPress CMS Integration

### Custom Post Type Definition

**File:** `wp-content/themes/ivy-spa/functions.php`

```php
function ivy_register_beauty_journeys_cpt() {
    register_post_type('beauty_journey', [
        'labels' => [
            'name' => 'Beauty Journeys',
            'singular_name' => 'Beauty Journey',
            'add_new' => 'Add New Journey',
            'edit_item' => 'Edit Journey'
        ],
        'public' => true,
        'has_archive' => true,
        'show_in_rest' => true, // Enable Gutenberg + REST API
        'menu_icon' => 'dashicons-star-filled',
        'supports' => ['title', 'editor', 'thumbnail', 'custom-fields'],
        'rewrite' => ['slug' => 'beauty-journeys']
    ]);
}
add_action('init', 'ivy_register_beauty_journeys_cpt');
```

### ACF Field Groups

**Group 1: Journey Basic Info**
```
- Customer (Relationship field → User/Customer CPT)
- Start Date (Date Picker)
- End Date (Date Picker)
- Duration (Number, auto-calculated)
- Total Treatments (Number)
- Total Investment (Number)
- Expert Name (Text)
- Expert Avatar (Image)
- Status (Select: In Progress, Completed, Archived)
- Featured (True/False)
```

**Group 2: Journey Results**
```
- Summary (Textarea)
- Key Results (Repeater):
  - Result Text (Text)
- Cover Photos (Gallery, max 3 images)
```

**Group 3: Timeline Phases (Repeater)**
```
- Phase Number (Number, auto-increment)
- Phase Title (Text)
- Phase Icon (Select: Material Icons list)
- Start Date (Date Picker)
- End Date (Date Picker)
- Description (Textarea)
- Goals (Textarea)
- Results Achieved (Textarea)
- Progress Photos (Gallery)
- Linked Reviews (Relationship → Review CPT)
- Linked Testimonials (Relationship → Testimonial CPT)
```

### REST API Endpoint Registration

```php
function ivy_beauty_journeys_api_endpoints() {
    register_rest_route('ivy/v1', '/beauty-journeys', [
        'methods' => 'GET',
        'callback' => 'ivy_get_beauty_journeys',
        'permission_callback' => '__return_true'
    ]);
    
    register_rest_route('ivy/v1', '/beauty-journeys/(?P<id>\d+)', [
        'methods' => 'GET',
        'callback' => 'ivy_get_beauty_journey_detail',
        'permission_callback' => '__return_true'
    ]);
}
add_action('rest_api_init', 'ivy_beauty_journeys_api_endpoints');
```

---

## 🛠️ Implementation Roadmap

### Phase 3: Frontend Components (THIS PHASE - 2 weeks)

#### Week 1: Core Components
- **Day 1-2:** Create `beauty-journeys-grid.html` with card layout
- **Day 3-4:** Create `beauty-journey-detail-modal.html` with stacking timeline
- **Day 5:** Create `journey-timeline-phase.html` expandable component
- **Day 6:** Create `journey-badge.html` for cross-linking
- **Day 7:** Create `beauty-journeys.json` sample data (10 journeys)

#### Week 2: Integration
- **Day 8-9:** Update `reviews.html` with Beauty Journeys tab + hash routing
- **Day 10:** Add journey badges to review cards in `reviews-grid.html`
- **Day 11:** Add journey badges to testimonial cards in `customer-testimonials-slider.html`
- **Day 12:** Implement cross-linking (badge click → open journey modal at phase)
- **Day 13:** Responsive design + dark mode testing
- **Day 14:** Documentation + QA testing

---

## 🎨 Brand Compliance Checklist

### Color Usage
- ✅ 85% White background (#FFFAFB)
- ✅ Tiffany Blue (#0ABAB5) for accents ONLY (borders, icons, badges)
- ✅ Gold (#BF9850) for premium badges only (≤1%)
- ✅ Text (#2B2C28) with proper contrast ratio >7:1

### Typography
- ✅ Headings: `font-playfair` bold
- ✅ UI/Labels: `font-montserrat` semibold (weight 600-700)
- ✅ Body: `font-futura` book (weight ≤500 ONLY)
- ❌ NEVER use Futura weight >500 (illegible)

### Spacing & Layout
- ✅ 40%+ white space in designs
- ✅ Section gaps ≥48px
- ✅ Card padding ≥24px
- ✅ Generous margins (don't fear empty space)

### Accessibility
- ✅ WCAG AA contrast ratios (4.5:1 text, 3:1 UI)
- ✅ Focus indicators on interactive elements
- ✅ ARIA labels for screen readers
- ✅ Keyboard navigation support (Tab, Enter, Esc)

---

## 📝 Testing Checklist

### Functional Tests
- [ ] Journey cards load from JSON data
- [ ] Click journey card → opens detail modal
- [ ] Timeline phases use stacking animation (sticky positioning)
- [ ] Click phase → expands to show reviews/testimonials
- [ ] Click review mini-card → opens review detail modal (stacked)
- [ ] Click testimonial mini-card → opens testimonial detail modal
- [ ] Close stacked modal → returns to journey modal
- [ ] Journey badges appear on linked reviews/testimonials
- [ ] Click badge → opens journey modal at specific phase
- [ ] Hash routing works: `/reviews.html#stories` shows Beauty Journeys tab

### Responsive Tests
- [ ] Desktop (1920px): 3-column grid, full timeline
- [ ] Tablet (768px): 2-column grid, simplified stack
- [ ] Mobile (375px): 1-column grid, 80px phase offsets

### Performance Tests
- [ ] Modal opens in <200ms
- [ ] Smooth scroll in timeline (60fps)
- [ ] Image lazy loading works
- [ ] No layout shift (CLS <0.1)

### Browser Tests
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari iOS
- [ ] Chrome Android

---

## 📚 References

### Existing Modal Components
- `components/reviews/review-detail-modal.html` - Review modal pattern (800px)
- `components/reviews/testimonial-detail-modal.html` - Testimonial modal (900px)
- `components/about/brand-story.html` - Stacking animation reference

### Design System
- `.github/copilot-instructions.md` - Brand color/typography rules
- `.cursorrules` - Complete design guidelines
- `DESIGN-SYSTEM-README.md` - Component patterns

### Integration Points
- `reviews.html` - Main page with tabs
- `components/reviews/reviews-grid.html` - Review cards
- `components/shared/customer-testimonials-slider.html` - Testimonial cards
- `assets/data/menu-structure.json` - Navigation menu

---

## 🎯 Success Metrics

### User Engagement
- **Goal:** 40% of review page visitors view ≥1 journey
- **Metric:** Journey modal open rate
- **Target:** Average time on journey modal >2 minutes

### Content Discoverability
- **Goal:** 60% of journeys accessed via badges (not direct navigation)
- **Metric:** Badge click-through rate
- **Target:** ≥3 phase expansions per journey view

### Conversion Impact
- **Goal:** 25% increase in booking conversions from journey viewers
- **Metric:** Journey view → booking completion rate
- **Target:** ≥15% booking rate (vs 12% baseline)

---

## 🚀 Next Steps After Phase 3

### Phase 4: Backend API Implementation (2 weeks)
- Database migration scripts
- REST API endpoint development
- Authentication & permissions
- Data validation & sanitization

### Phase 5: WordPress CMS Integration (1 week)
- Custom post type registration
- ACF field groups setup
- Admin UI customization
- Auto-journey creation logic

### Phase 6: Testing & Optimization (1 week)
- End-to-end testing
- Performance optimization
- SEO implementation (structured data)
- Analytics tracking setup

---

**Document Status:** ✅ PHASE 3 COMPLETE - UGC Flow Implemented  
**Data Version:** 2.0 (UGC Flow Enabled)  
**Last Updated:** November 14, 2025  
**Next Action:** Test frontend integration with v2.0 data structure

---

## 🎉 UGC Flow Implementation Summary

### Completed (Phase 3 Extended)

✅ **Data Structure v2.0** (820 lines)
- 10 complete journeys with full relational linking
- 9 categories linked from services.json
- 11 services linked across journeys
- 6 staff members featured
- 5 reviews linked to phases
- 3 locations distributed
- Metadata documentation included

✅ **Relational Architecture**
```
Categories (services.json)
    ↓ category_id
Services (services.json)
    ↓ primary_service_ids, timeline.service_ids
Journeys (beauty-journeys.json v2.0)
    ↓ timeline.review_ids
Reviews (reviews.json)
    ↑↓ Bi-directional via service_id
Staff (staff.json)
    ↓ expert.staff_id
Locations (locations.json)
    ↓ customer.location_id
```

✅ **Frontend Components**
- beauty-journeys-grid.html with auto-category detection
- beauty-journey-detail-modal.html with stacking timeline
- reviews.html with 3-tab system
- Filter system ready for category_id

### Ready for Next Phase

**Frontend Integration Tasks:**
1. Update journey detail modal to fetch service details from services.json
2. Display expert profiles from staff.json
3. Show linked reviews from reviews.json
4. Display location info from locations.json
5. Create "Write Your Journey" UGC submission form

**Backend API Tasks:**
1. Implement relationships in database schema
2. Create API endpoints for UGC journey submission
3. Build admin approval workflow
4. Add journey search by service/staff/location

**Success Metrics:**
- All 10 journeys have complete relational data ✅
- 5-way data linking implemented ✅
- Version 2.0 metadata documented ✅
- Frontend components compatible ✅
- Ready for user-generated content ✅
