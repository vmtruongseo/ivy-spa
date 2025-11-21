# 📁 DOCUMENTATION STRUCTURE & ORGANIZATION GUIDE

**Last Updated:** November 20, 2025  
**Purpose:** Phân định rõ ràng vai trò của `/docs` và `/Project_Plan`

---

## 🎯 TÓM TẮT EXECUTIVE

### Vấn Đề Hiện Tại
- ❌ **Duplicate content**: Cả 2 thư mục đều chứa documentation
- ❌ **Confusion**: Không rõ file nào nên lưu ở đâu
- ❌ **Scattered logs**: Implementation logs nằm rải rác

### Giải Pháp
- ✅ **`/Project_Plan`** → Strategic planning & high-level docs
- ✅ **`/docs`** → Technical implementation logs & detailed specs
- ✅ Clear migration path for existing files

---

## 📂 PHÂN ĐỊNH THƯ MỤC

### `/Project_Plan` - STRATEGIC & PLANNING DOCS

**Vai trò:** Top-level project management, roadmaps, business planning

**Nội dung:**
```
Project_Plan/
├── README.md                           # Project overview & quick start
├── INDEX.md                            # Master index
├── PROJECT-STATUS-2025-11.md           # Current status (high-level)
├── PROJECT-ROADMAP.md                  # Development timeline
├── ROADMAP.md                          # Detailed roadmap
├── PROJECT-MANAGEMENT.md               # Workflows & conventions
├── PROJECT-SUMMARY.md                  # Executive summary
├── PROJECT-STRUCTURE-ANALYSIS.md       # Architecture overview
├── CHANGELOG.md                        # Version history
├── UPDATE-LOG.md                       # High-level updates
├── MAINTENANCE.md                      # Maintenance guide
├── DEV-QUICK-START.md                  # Developer onboarding
├── COMPONENTS.md                       # Component inventory
├── sitemap.md                          # Site structure
├── pages-content-plan.csv              # Content planning
├── website-implementation-quote-items.csv  # Budget tracking
│
├── features/                           # Feature specifications
│   ├── Website-feature-list.csv        # Website features
│   ├── Webapp-feature-list.csv         # WebApp features
│   └── FEATURE-GAP-ANALYSIS.md         # Gap analysis
│
├── architecture/                       # System architecture
│   ├── COMPONENT-INVENTORY-MAP.md      # Component mapping
│   ├── WEBAPP-API-SPEC.md              # API specifications
│   ├── WEBAPP-DATABASE-SCHEMA.md       # Database design
│   └── WEBAPP-PWA-ARCHITECTURE.md      # PWA architecture
│
└── references/                         # Research & analysis
    ├── LAVENDER-WEBSITE-REFERENCE-ANALYSIS.md
    ├── TR-SPA-WEBAPP-REFERENCE-ANALYSIS.md
    └── WEBAPP-SCREENSHOT-REVIEW-GUIDE.md
```

**Khi nào dùng `/Project_Plan`:**
- ✅ Project roadmaps & timelines
- ✅ Feature planning & gap analysis
- ✅ Architecture decisions
- ✅ Budget & resource planning
- ✅ Competitor analysis
- ✅ Strategic documentation
- ✅ Client-facing documents

---

### `/docs` - TECHNICAL IMPLEMENTATION LOGS

**Vai trò:** Detailed technical specs, implementation logs, troubleshooting

**Nội dung:**
```
docs/
├── GAPS-SUMMARY.md                     # Implementation gaps (executive)
├── WEBSITE-GAPS-ANALYSIS.md            # Detailed gap analysis
├── WEBSITE-COMPLETION-CHECKLIST.md     # Daily task checklist
├── IMPLEMENTATION-PROGRESS-2025-11.md  # Monthly progress
├── I18N-INTEGRATION-SUMMARY.md         # i18n implementation
├── TEAM-REVIEW-INTEGRATION-COMPLETE.md # Feature completion log
├── DESIGN-SYSTEM-README.md             # Design system specs
├── MISSING-IMAGES-REPORT.json          # Asset tracking
├── PAGE-TEST-RESULTS.json              # QA results
│
├── Audit_MultiLanguage_i18n/           # i18n audit logs
│   ├── AUDIT-REVISION-SUMMARY.md
│   ├── BREADCRUMB-I18N-FIX.md
│   ├── i18n-audit-report-REVISED.md
│   └── i18n-checklist.md
│
├── Beauty_Journey/                     # Feature implementation logs
│   ├── BEAUTY-JOURNEYS-PHASE3-COMPLETE.md
│   ├── BEAUTY-JOURNEY-DETAIL-FIXES.md
│   └── JOURNEY-SLIDE-BUGFIX-NOV15.md
│
├── Blog_System/                        # Blog feature logs
│   ├── BLOG-DETAIL-FIX-2025-11-17.md
│   ├── BLOG-CATEGORIES-FEATURED-FIX.md
│   └── BLOG-TEST-GUIDE.md
│
├── Booking_module/                     # Booking system logs
│   └── BOOKING-SYSTEM-UPDATE.md
│
├── bugs_fix/                           # Bug fix logs
│   ├── FINAL-DEPLOYMENT-CHECKLIST.md
│   ├── FIX-BREADCRUMB-404-FINAL-2025-11-12.md
│   └── FIX-IMAGE-404-ERRORS-2025-11-12.md
│
├── componenst-design/                  # Component implementation
│   ├── BUTTON-VARIANTS-COMPLETE.md
│   ├── COLOR-VIOLATIONS-FIXED.md
│   └── BASE-URL-CONFIG.md
│
├── Content_Plan/                       # Content creation logs
├── Data/                               # Data documentation
├── Services/                           # Service feature logs
├── Reviews_Testimonials/               # Review system logs
├── Menu_System/                        # Navigation logs
├── Mobile/                             # Mobile UX logs
├── Testing/                            # QA logs
└── UI_Components/                      # Component specs
```

**Khi nào dùng `/docs`:**
- ✅ Bug fix logs (với date stamp)
- ✅ Feature implementation progress
- ✅ Technical troubleshooting guides
- ✅ Code refactoring logs
- ✅ Component specifications
- ✅ QA test results
- ✅ Asset tracking (images, videos)
- ✅ Development session logs
- ✅ Audit reports

---

## 🔄 FILE MIGRATION PLAN

### Files Cần Di Chuyển

#### 1. **Từ `/docs` → `/Project_Plan`**

**Rationale:** Strategic docs không thuộc technical implementation

```bash
# None currently - docs/ correctly contains implementation logs
```

#### 2. **Từ `/Project_Plan` → `/docs`**

**Rationale:** Detailed specs should be in docs/

```bash
# COMPONENTS.md might be better in /docs/UI_Components/
# But keep in /Project_Plan for now as it's a master inventory
```

#### 3. **Files Đúng Vị Trí (Keep)**

**`/Project_Plan` (Strategic) ✅**
- All roadmap files
- All feature planning CSVs
- PROJECT-*.md files
- architecture/ folder
- references/ folder

**`/docs` (Technical) ✅**
- All bug fix logs
- All feature completion logs
- All audit reports
- All subsystem folders (Blog_System/, Booking_module/, etc.)

---

## 📝 NAMING CONVENTIONS

### Strategic Docs (`/Project_Plan`)
```
PROJECT-[TOPIC].md          # PROJECT-ROADMAP.md
FEATURE-[NAME].md           # FEATURE-GAP-ANALYSIS.md
[TOPIC]-ANALYSIS.md         # LAVENDER-WEBSITE-REFERENCE-ANALYSIS.md
```

### Implementation Logs (`/docs`)
```
[FEATURE]-[ACTION]-[DATE].md         # BLOG-DETAIL-FIX-2025-11-17.md
[SYSTEM]-INTEGRATION-SUMMARY.md      # I18N-INTEGRATION-SUMMARY.md
[FEATURE]-PHASE[N]-COMPLETE.md       # BEAUTY-JOURNEYS-PHASE3-COMPLETE.md
FIX-[BUG]-[DATE].md                  # FIX-BREADCRUMB-404-FINAL-2025-11-12.md
```

### Folders
```
/docs/[Feature_Name]/        # Beauty_Journey/, Blog_System/
/docs/[System_Area]/         # Audit_MultiLanguage_i18n/
```

---

## 🎯 WORKFLOW GUIDELINES

### Khi Tạo File Mới

**1. Hỏi bản thân:**
- ❓ Đây là strategic planning hay technical implementation?
- ❓ Client có cần đọc file này không?
- ❓ File này dùng cho high-level decision hay day-to-day development?

**2. Decision Tree:**
```
START
├─ Strategic/Planning? → /Project_Plan
│  ├─ Roadmap → PROJECT-ROADMAP.md
│  ├─ Feature spec → features/
│  ├─ Architecture → architecture/
│  └─ Research → references/
│
└─ Implementation/Technical? → /docs
   ├─ Bug fix → bugs_fix/FIX-[bug]-[date].md
   ├─ Feature log → [Feature_Name]/[FEATURE]-COMPLETE.md
   ├─ Audit → Audit_*/
   └─ Testing → Testing/
```

### Khi Update Existing Docs

**Daily Implementation Work:**
```bash
# Update technical progress
docs/IMPLEMENTATION-PROGRESS-2025-11.md

# Log feature completion
docs/[Feature]/[FEATURE]-COMPLETE.md

# Track bugs
docs/bugs_fix/FIX-[bug]-[date].md
```

**Monthly/Milestone Reviews:**
```bash
# Update high-level status
Project_Plan/PROJECT-STATUS-2025-11.md

# Update roadmap
Project_Plan/PROJECT-ROADMAP.md

# Update changelog
Project_Plan/CHANGELOG.md
```

---

## 📊 DOCUMENTATION MATRIX

| Doc Type | Location | Update Frequency | Audience |
|----------|----------|------------------|----------|
| **Roadmap** | `/Project_Plan` | Monthly | PM, Client, Team |
| **Status Report** | `/Project_Plan` | Weekly | PM, Client |
| **Feature Specs** | `/Project_Plan/features` | Once (planning) | Developers |
| **Implementation Log** | `/docs/[Feature]` | Daily/After task | Developers |
| **Bug Fixes** | `/docs/bugs_fix` | Per fix | Developers, QA |
| **Audit Reports** | `/docs/Audit_*` | After audit | Developers, QA |
| **Architecture** | `/Project_Plan/architecture` | Milestone | Architects, Devs |
| **Component Specs** | `/docs/UI_Components` | Per component | Developers |
| **Test Results** | `/docs/Testing` | Per test run | QA, Developers |
| **Changelog** | `/Project_Plan` | Per release | All stakeholders |

---

## 🚀 IMMEDIATE ACTION ITEMS

### 1. Create Index Files (30 mins)

**`/Project_Plan/INDEX.md`** - Master index
```markdown
# Project Plan Index
- [Roadmap](PROJECT-ROADMAP.md)
- [Status](PROJECT-STATUS-2025-11.md)
- [Features](features/)
- ...
```

**`/docs/INDEX.md`** - Implementation logs index
```markdown
# Documentation Index
- [Gap Analysis](WEBSITE-GAPS-ANALYSIS.md)
- [Implementation Progress](IMPLEMENTATION-PROGRESS-2025-11.md)
- [Feature Logs](Beauty_Journey/)
- ...
```

### 2. Update README Files (15 mins)

**`/Project_Plan/README.md`** - Already good ✅

**`/docs/README.md`** - Create new
```markdown
# IVY Beauty & Spa - Technical Documentation

This folder contains detailed implementation logs, bug fixes, audit reports, and technical specifications.

For high-level planning and roadmaps, see `/Project_Plan`.

## Quick Links
- [Gap Analysis](WEBSITE-GAPS-ANALYSIS.md)
- [Completion Checklist](WEBSITE-COMPLETION-CHECKLIST.md)
- [Implementation Progress](IMPLEMENTATION-PROGRESS-2025-11.md)

## Folder Structure
See [INDEX.md](INDEX.md) for complete listing.
```

### 3. Archive Outdated Files (15 mins)

Create `/docs/archive/` and move:
- `i18n-audit-report.md.outdated` → `/docs/archive/`
- Any other `.outdated` files

---

## 📋 MAINTENANCE CHECKLIST

### Daily (Development)
- [ ] Log bug fixes in `/docs/bugs_fix/`
- [ ] Update feature completion logs in `/docs/[Feature]/`
- [ ] Update implementation progress

### Weekly (Sprint Review)
- [ ] Update `/Project_Plan/PROJECT-STATUS-2025-11.md`
- [ ] Review and consolidate logs
- [ ] Update roadmap if needed

### Monthly (Milestone)
- [ ] Create new status report in `/Project_Plan/`
- [ ] Update `/Project_Plan/CHANGELOG.md`
- [ ] Archive old implementation logs
- [ ] Update `/Project_Plan/PROJECT-ROADMAP.md`

### Per Release
- [ ] Comprehensive changelog
- [ ] Documentation audit
- [ ] Archive outdated docs
- [ ] Update README files

---

## 🎓 EXAMPLES

### Example 1: New Feature Implementation

**Scenario:** Implementing aftercare system for service pages

**Documents to create:**

1. **Planning (before coding):**
   ```
   /Project_Plan/features/AFTERCARE-SYSTEM-SPEC.md
   ```
   - Feature requirements
   - User stories
   - Acceptance criteria

2. **During implementation:**
   ```
   /docs/Services/AFTERCARE-IMPLEMENTATION-LOG.md
   ```
   - Daily progress
   - Code decisions
   - Challenges faced

3. **After completion:**
   ```
   /docs/Services/AFTERCARE-SYSTEM-COMPLETE.md
   ```
   - What was built
   - Files modified
   - Testing checklist
   - Known issues

4. **Update existing docs:**
   ```
   /Project_Plan/PROJECT-STATUS-2025-11.md (update %)
   /docs/IMPLEMENTATION-PROGRESS-2025-11.md (add entry)
   ```

### Example 2: Bug Fix

**Scenario:** Fix broken image paths on service detail pages

**Documents to create:**

```
/docs/bugs_fix/FIX-SERVICE-IMAGES-2025-11-17.md
```

**Content:**
- Bug description
- Root cause
- Solution
- Files modified
- Testing steps

**Update:**
```
/docs/IMPLEMENTATION-PROGRESS-2025-11.md
```

---

## 🔗 CROSS-REFERENCES

**Always link between docs:**

```markdown
<!-- In /docs/Services/AFTERCARE-COMPLETE.md -->
See feature spec: [Aftercare System Spec](../../Project_Plan/features/AFTERCARE-SYSTEM-SPEC.md)

<!-- In /Project_Plan/PROJECT-STATUS-2025-11.md -->
Implementation log: [Aftercare Implementation](../docs/Services/AFTERCARE-IMPLEMENTATION-LOG.md)
```

---

## ✅ VALIDATION CHECKLIST

Before creating a new doc, ask:

- [ ] Does this doc fit existing structure?
- [ ] Is filename following conventions?
- [ ] Is it in the right folder?
- [ ] Does it have proper header (date, status, purpose)?
- [ ] Are cross-references included?
- [ ] Is it linked from INDEX.md?

---

**Created:** November 17, 2025  
**Owner:** IVY Beauty & Spa Development Team  
**Next Review:** End of November 2025
