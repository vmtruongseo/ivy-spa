# 🗂️ PROJECT REORGANIZATION PLAN - November 20, 2025

**Purpose:** Sắp xếp lại cấu trúc tài liệu dự án, loại bỏ duplicate, cập nhật thông tin mới nhất

---

## 📊 ANALYSIS SUMMARY

### Files to Merge (Duplicates)

| Keep | Archive/Delete | Reason |
|------|----------------|--------|
| **README.md** | README-MASTER.md | README.md đầy đủ hơn (có WebApp) |
| **ROADMAP.md** | PROJECT-ROADMAP.md | Nội dung giống nhau, ROADMAP ngắn gọn hơn |
| **PROJECT-STATUS-2025-11.md** | None | File chính, cập nhật mới nhất |

### Files to Archive (Outdated)

**Move to `/Project_Plan/archive/updates/`:**
- `PROJECT-UPDATE-2025-11-17.md`
- `PROJECT-UPDATE-2025-11-17-SESSION2.md`
- `PROJECT-UPDATE-2025-11-18.md`
- `SMARTMEAL-ADAPTATION-ANALYSIS-PART1.md`
- `SMARTMEAL-ADAPTATION-ANALYSIS-PART2.md`

**Reason:** Session-specific updates đã được merge vào PROJECT-STATUS và CHANGELOG

### Current Website-TypeScript Structure

**Total Pages:** 39 HTML files (confirmed scan Nov 20, 2025)

**Main Categories:**
1. **Core Pages (18):**
   - home.html, index.html
   - about.html, contact.html, locations.html, team.html
   - services.html, service-detail.html, services-search.html, category.html
   - products.html, products-category.html, product-detail.html
   - cart.html, payment.html, thankyou.html, track-order.html
   - pricing.html, promotions.html
   - reviews.html, blog.html, blog-detail.html
   - beauty-journeys.html, beauty-journey-detail.html
   - booking.html, consent-forms.html
   - faq.html, videos.html
   - sitemap.html, privacy-policy.html, terms-of-service.html

2. **Templates (2):**
   - `_page-template-sticky-header.html`
   - `_service-detail-template-dynamic.html`

3. **Testing/Dev Pages (6):**
   - design-system.html, design-system-local.html, design-analysis.html
   - test-cart-data.html, test-consent-forms.html, consent-forms-checklist.html

**Components:** 124+ (confirmed in PROJECT-STATUS)

**TypeScript Files:** 45 converted files (17,645 lines)

---

## 🎯 RESTRUCTURING PLAN

### Phase 1: Create Archive Structure ✅

```
/Project_Plan/
├── archive/                    # NEW
│   ├── updates/               # Session updates
│   │   ├── PROJECT-UPDATE-2025-11-17.md
│   │   ├── PROJECT-UPDATE-2025-11-17-SESSION2.md
│   │   └── PROJECT-UPDATE-2025-11-18.md
│   └── analysis/              # OLD analysis docs
│       ├── SMARTMEAL-ADAPTATION-ANALYSIS-PART1.md
│       ├── SMARTMEAL-ADAPTATION-ANALYSIS-PART2.md
│       ├── PROJECT-STRUCTURE-ANALYSIS.md (maybe)
│       └── README-MASTER.md (maybe)
```

### Phase 2: Merge Duplicate Files ✅

**Action 1: README.md (Keep) vs README-MASTER.md (Archive)**
- Keep: `README.md` (more comprehensive with WebApp)
- Archive: `README-MASTER.md` → `/archive/README-MASTER-2025-11.md`

**Action 2: ROADMAP.md vs PROJECT-ROADMAP.md**
- Analysis needed: Check which is more up-to-date
- Likely keep: `ROADMAP.md` (Nov 20 update)
- Likely archive: `PROJECT-ROADMAP.md`

### Phase 3: Create Master Navigation ✅

**README.md** → Entry point
```markdown
## 📚 Quick Navigation

- **[INDEX.md](INDEX.md)** - Complete documentation index
- **[PROJECT-STATUS-CURRENT.md](../PROJECT-STATUS-CURRENT.md)** - Active Status
- **[PROJECT-STATUS-2025-11.md](PROJECT-STATUS-2025-11.md)** - Archived Status
- **[ROADMAP.md](ROADMAP.md)** - Development timeline
- **[COMPONENTS.md](COMPONENTS.md)** - Component library
```

**INDEX.md** → Table of Contents
- Link to all key documents
- Categorize by: Status, Features, Guides, Reference
- Add "Recent Updates" section

### Phase 4: Update Documentation ✅

**Files to Update:**

1. **PROJECT-STATUS-2025-11.md**
   - Update page count: 46 → 39 confirmed
   - Update E-Commerce status: 98% → 99% (verified Nov 20)
   - Add menu structure update (Nov 20)
   - Add sitemap update (Nov 20)

2. **COMPONENTS.md**
   - Update Global Components: 6 → 9
   - Add Welcome Popup
   - Add Cart Sidebar
   - Add Cookie Consent Banner
   - Update Last Updated: Oct 30 → Nov 20

3. **sitemap.md**
   - Already updated ✅ (Nov 20)
   - Verify all sections current

4. **ROADMAP.md**
   - Update v1.6.0 status: In Progress → 98% Complete
   - Update v1.7.0 planning details
   - Add Nov 20 updates (menu, sitemap, track order)

5. **CHANGELOG.md**
   - Add v1.6.0 section with Nov 20 updates
   - Document menu-structure.json v2.0.0
   - Document sitemap updates
   - Document thank you page enhancements

6. **INDEX.md**
   - Update links to reflect new structure
   - Add archive section
   - Update status percentages

---

## 📝 IMPLEMENTATION CHECKLIST

### Phase 1: Archive Setup
- [ ] Create `/Project_Plan/archive/` folder
- [ ] Create `/Project_Plan/archive/updates/` subfolder
- [ ] Create `/Project_Plan/archive/analysis/` subfolder
- [ ] Move session update files to archive/updates/
- [ ] Move analysis files to archive/analysis/
- [ ] Update README in archive folders explaining contents

### Phase 2: Merge Duplicates
- [ ] Compare README.md vs README-MASTER.md
- [ ] Archive README-MASTER.md
- [ ] Compare ROADMAP.md vs PROJECT-ROADMAP.md
- [ ] Decide which to keep/archive
- [ ] Update all internal links pointing to archived files

### Phase 3: Navigation Structure
- [ ] Update README.md with navigation section
- [ ] Update INDEX.md with complete file list
- [ ] Add cross-references between docs
- [ ] Create "Recent Changes" section in INDEX.md

### Phase 4: Content Updates
- [ ] Update PROJECT-STATUS-2025-11.md
  - Page count verification
  - Component count (9 global)
  - E-commerce status
  - Recent changes (Nov 20)
  
- [ ] Update COMPONENTS.md
  - Add 3 new global components
  - Update version to 2.0.0
  - Add cart-sidebar details
  
- [ ] Update ROADMAP.md
  - v1.6.0 status
  - Add Nov 20 milestones
  
- [ ] Update CHANGELOG.md
  - Add v1.6.0 entry
  - Document recent changes
  
- [ ] Update INDEX.md
  - Add archive links
  - Update status percentages

### Phase 5: Verification
- [ ] Check all internal links work
- [ ] Verify no broken references
- [ ] Test navigation flow: README → INDEX → specific docs
- [ ] Review for consistency (dates, versions, percentages)

---

## 🎯 SUCCESS CRITERIA

✅ **Organization:**
- All outdated files in `/archive/`
- No duplicate active files
- Clear folder structure

✅ **Navigation:**
- README.md as clear entry point
- INDEX.md as comprehensive table of contents
- All docs linked correctly

✅ **Accuracy:**
- All stats current (Nov 20, 2025)
- All recent changes documented
- Version numbers consistent

✅ **Usability:**
- New developers can find info in <3 clicks
- AI agents know which doc to read first
- Clear "last updated" dates on all docs

---

**Created:** November 20, 2025  
**Status:** Planning Phase  
**Next Step:** Execute Phase 1 (Archive Setup)
