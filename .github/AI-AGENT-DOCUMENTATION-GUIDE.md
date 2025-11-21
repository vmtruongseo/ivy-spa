# 🤖 AI AGENT DOCUMENTATION GUIDE

**Purpose:** Guide AI agents (GitHub Copilot, Cursor, etc.) to use correct documentation folders  
**Last Updated:** November 17, 2025  
**Authority:** This file defines the ONLY correct way to organize project documentation

---

## 🎯 QUICK DECISION TREE

```
Is it about WHAT we're building and WHY?
├─ YES → Use `/Project_Plan`
└─ NO → Is it about HOW we built it or bugs we fixed?
   ├─ YES → Use `/docs`
   └─ NO → Ask user for clarification
```

---

## 📂 FOLDER AUTHORITY

### `/Project_Plan` - STRATEGIC PLANNING

**Authority Level:** 🔴 **CRITICAL** - Read before making architecture decisions

**Use for:**
- ✅ Project roadmaps & timelines
- ✅ Feature specifications (CSV files)
- ✅ Architecture decisions & system design
- ✅ Budget tracking & resource planning
- ✅ Competitor analysis
- ✅ Client-facing documents
- ✅ High-level status updates

**Key Files AI Must Reference:**
1. `PROJECT-STATUS-2025-11.md` - Current project state (CHECK THIS FIRST)
2. `PROJECT-ROADMAP.md` - Development timeline
3. `features/FEATURE-GAP-ANALYSIS.md` - Feature completion tracking
4. `DOCUMENTATION-STRUCTURE.md` - Documentation rules (this guide)
5. `PROJECT-MANAGEMENT.md` - Workflows & conventions
6. `COMPONENTS.md` - Component inventory

**Examples:**
- Creating new feature → Check `features/FEATURE-GAP-ANALYSIS.md` first
- Planning timeline → Update `PROJECT-ROADMAP.md`
- Architecture change → Document in `architecture/` folder

---

### `/docs` - TECHNICAL IMPLEMENTATION

**Authority Level:** 🟡 **IMPORTANT** - Update after completing work

**Use for:**
- ✅ Implementation logs (dated)
- ✅ Bug fix reports
- ✅ Audit reports (i18n, accessibility, performance)
- ✅ Feature completion logs
- ✅ Daily progress tracking
- ✅ Technical troubleshooting
- ✅ Subsystem documentation

**Key Files AI Must Update:**
1. `IMPLEMENTATION-PROGRESS-2025-11.md` - Monthly progress (UPDATE AFTER MAJOR FEATURES)
2. `WEBSITE-COMPLETION-CHECKLIST.md` - Daily task tracking
3. `WEBSITE-GAPS-ANALYSIS.md` - Detailed gap analysis
4. Subsystem folders: `Beauty_Journey/`, `Blog_System/`, `Booking_module/`, etc.

**Examples:**
- Completed feature → Create `[Feature]/[FEATURE-NAME]-COMPLETE.md`
- Fixed bug → Create `bugs_fix/FIX-[BUG-NAME]-[DATE].md`
- Audit done → Create `Audit_*/[AUDIT-TYPE]-[DATE].md`

---

## 🤖 AI AGENT WORKFLOWS

### Workflow 1: Starting New Feature

```
1. READ: /Project_Plan/features/FEATURE-GAP-ANALYSIS.md
   → Check if feature already planned/completed

2. READ: /Project_Plan/PROJECT-STATUS-2025-11.md
   → Understand current project state

3. READ: /docs/WEBSITE-GAPS-ANALYSIS.md (if web feature)
   → Check detailed technical requirements

4. IMPLEMENT: Write code

5. CREATE: /docs/[Subsystem]/[FEATURE-NAME]-COMPLETE.md
   → Document what you built (files, changes, testing)

6. UPDATE: /docs/IMPLEMENTATION-PROGRESS-2025-11.md
   → Add to monthly progress log

7. UPDATE: /Project_Plan/features/FEATURE-GAP-ANALYSIS.md
   → Mark feature as complete ✅
```

### Workflow 2: Fixing Bug

```
1. IDENTIFY: Bug description + files affected

2. CREATE: /docs/bugs_fix/FIX-[BUG-NAME]-2025-11-17.md
   → Document: Problem, Root Cause, Solution, Files Modified

3. IMPLEMENT: Fix code

4. UPDATE: /docs/IMPLEMENTATION-PROGRESS-2025-11.md
   → Add to "Bug Fixes" section (if significant)
```

### Workflow 3: Architecture Change

```
1. READ: /Project_Plan/architecture/ (relevant files)
   → Understand current architecture

2. DISCUSS: Get user approval for major changes

3. UPDATE: /Project_Plan/architecture/[RELEVANT-FILE].md
   → Document new architecture decision

4. IMPLEMENT: Code changes

5. CREATE: /docs/[Subsystem]/[ARCHITECTURE-CHANGE]-IMPLEMENTATION.md
   → Document how you implemented it
```

### Workflow 4: Daily Development

```
1. READ: /docs/WEBSITE-COMPLETION-CHECKLIST.md
   → Check today's tasks

2. READ: /Project_Plan/PROJECT-STATUS-2025-11.md
   → Understand priorities

3. IMPLEMENT: Work on tasks

4. UPDATE: /docs/WEBSITE-COMPLETION-CHECKLIST.md
   → Mark tasks complete [x]

5. UPDATE: /docs/IMPLEMENTATION-PROGRESS-2025-11.md (if major milestone)
   → Add to progress log
```

---

## 📝 FILE NAMING CONVENTIONS

### Strategic Files (`/Project_Plan`)

```
PROJECT-[TOPIC].md          # High-level project docs
FEATURE-[NAME].md           # Feature specifications
[TOPIC]-ANALYSIS.md         # Analysis & research
[AREA]-ARCHITECTURE.md      # Architecture docs
[feature-list].csv          # Feature tracking spreadsheets
CHANGELOG.md                # Version history
ROADMAP.md                  # Development roadmap
```

**Examples:**
- `PROJECT-STATUS-2025-11.md`
- `FEATURE-GAP-ANALYSIS.md`
- `WEBAPP-API-SPEC.md`
- `Website-feature-list.csv`

### Technical Files (`/docs`)

```
[FEATURE]-COMPLETE.md                    # Feature completion log
[FEATURE]-[ACTION]-[DATE].md            # Dated implementation
FIX-[BUG-NAME]-[DATE].md                # Bug fix log
AUDIT-[TYPE]-[DATE].md                  # Audit reports
[FEATURE]-IMPLEMENTATION-PROGRESS.md    # Ongoing progress
WEBSITE-[TOPIC].md                      # Website-specific docs
```

**Examples:**
- `TEAM-REVIEW-INTEGRATION-COMPLETE.md`
- `REVIEWS-FILTER-DYNAMIC-COMPLETE.md`
- `FIX-HEADER-SCROLL-BUG-2025-11-15.md`
- `AUDIT-REVISION-SUMMARY.md`
- `IMPLEMENTATION-PROGRESS-2025-11.md`

---

## 🚨 CRITICAL RULES FOR AI AGENTS

### Rule 1: ALWAYS Check Status First
```
Before implementing ANY feature:
→ READ /Project_Plan/PROJECT-STATUS-2025-11.md
→ READ /Project_Plan/features/FEATURE-GAP-ANALYSIS.md
→ Verify feature not already complete
```

### Rule 2: Document Completion
```
After completing ANY feature:
→ CREATE feature completion log in /docs/[Subsystem]/
→ UPDATE /docs/IMPLEMENTATION-PROGRESS-2025-11.md
→ UPDATE /Project_Plan/features/FEATURE-GAP-ANALYSIS.md (mark ✅)
```

### Rule 3: Use Correct Folder
```
Strategic planning → /Project_Plan
Technical implementation → /docs
When in doubt → Ask user
```

### Rule 4: Cross-Reference Documents
```
Always include links to related docs:
- "See /Project_Plan/FEATURE-GAP-ANALYSIS.md for feature status"
- "Implementation details in /docs/[Subsystem]/[FEATURE]-COMPLETE.md"
```

### Rule 5: Update Root Summary
```
After major milestones (e.g., completing Week 1 tasks):
→ CREATE /PROJECT-UPDATE-[DATE].md at root level
→ Executive summary of what changed
→ Links to all updated docs
```

---

## 📋 DOCUMENTATION TEMPLATES

### Template 1: Feature Completion Log (`/docs`)

```markdown
# [FEATURE NAME] - IMPLEMENTATION COMPLETE

**Date:** YYYY-MM-DD  
**Status:** ✅ Complete | ⏳ In Progress | ⚠️ Partial  
**Related Feature:** [Link to feature spec in /Project_Plan]

---

## Overview

Brief description of feature and why it was needed.

## Files Created

- `path/to/file1.html` - Description
- `path/to/file2.js` - Description

## Files Modified

- `path/to/file3.html` - What changed
- `path/to/file4.json` - What changed

## Implementation Details

### Component Structure
[Explain architecture]

### Data Flow
[Explain how data moves]

### Integration Points
[What it connects to]

## Testing

- [x] Feature works in light mode
- [x] Feature works in dark mode
- [x] Mobile responsive
- [x] i18n support (vi/en)
- [x] No console errors

## Known Issues

None | [List any known issues]

## Related Documentation

- Feature spec: `/Project_Plan/features/FEATURE-GAP-ANALYSIS.md`
- Progress log: `/docs/IMPLEMENTATION-PROGRESS-2025-11.md`
```

### Template 2: Bug Fix Log (`/docs/bugs_fix`)

```markdown
# FIX - [Bug Name] - [Date]

**Severity:** 🔴 Critical | 🟡 High | 🟢 Medium | 🔵 Low  
**Status:** ✅ Fixed | ⏳ In Progress | ⚠️ Workaround

---

## Problem

[What was broken]

## Root Cause

[Why it was broken]

## Solution

[How you fixed it]

## Files Modified

- `path/to/file.js` - Lines 123-145 - What changed

## Testing

- [x] Bug no longer occurs
- [x] No regression in other features

## Prevention

[How to avoid this in the future]
```

---

## 🔍 COMMON AI AGENT MISTAKES TO AVOID

### ❌ Mistake 1: Creating Docs in Wrong Folder
```
WRONG: Created /Project_Plan/FIX-HEADER-BUG.md
RIGHT: Created /docs/bugs_fix/FIX-HEADER-BUG-2025-11-17.md
```

### ❌ Mistake 2: Not Checking Status First
```
WRONG: Implemented team page without checking if it exists
RIGHT: Read FEATURE-GAP-ANALYSIS.md first, saw it's complete
```

### ❌ Mistake 3: Not Updating Progress Logs
```
WRONG: Completed feature but didn't update any docs
RIGHT: Updated IMPLEMENTATION-PROGRESS and FEATURE-GAP-ANALYSIS
```

### ❌ Mistake 4: Using Wrong File Names
```
WRONG: team-page-done.md
RIGHT: TEAM-PAGE-INTEGRATION-COMPLETE.md
```

### ❌ Mistake 5: Creating Redundant Docs
```
WRONG: Created new PROJECT-STATUS.md when one exists
RIGHT: Updated existing PROJECT-STATUS-2025-11.md
```

---

## 📊 DOCUMENTATION MATRIX

| Document Type | Location | Frequency | Audience |
|--------------|----------|-----------|----------|
| **Roadmaps** | `/Project_Plan` | Monthly | Stakeholders + Devs |
| **Feature Specs** | `/Project_Plan/features` | Per feature | Devs |
| **Architecture** | `/Project_Plan/architecture` | Per system | Devs |
| **Feature Completion** | `/docs/[Subsystem]` | Per feature | Devs |
| **Bug Fixes** | `/docs/bugs_fix` | Per bug | Devs |
| **Audit Reports** | `/docs/Audit_*` | Per audit | QA + Devs |
| **Progress Logs** | `/docs` | Weekly/Monthly | All |
| **Quick Reference** | Root `PROJECT-UPDATE-*.md` | After milestones | All |

---

## 🎓 AI AGENT TRAINING SCENARIOS

### Scenario 1: User asks "Create aftercare component"

**AI Agent should:**
1. ✅ Check `/Project_Plan/features/FEATURE-GAP-ANALYSIS.md` → See if planned
2. ✅ Check `/docs/WEBSITE-GAPS-ANALYSIS.md` → Get technical requirements
3. ✅ Implement component
4. ✅ Create `/docs/Services/AFTERCARE-COMPONENT-COMPLETE.md`
5. ✅ Update `/docs/IMPLEMENTATION-PROGRESS-2025-11.md`
6. ✅ Update `/Project_Plan/features/FEATURE-GAP-ANALYSIS.md` (mark complete)

### Scenario 2: User asks "Fix dark mode in header"

**AI Agent should:**
1. ✅ Identify bug
2. ✅ Fix code
3. ✅ Create `/docs/bugs_fix/FIX-HEADER-DARK-MODE-2025-11-17.md`
4. ✅ Update `/docs/IMPLEMENTATION-PROGRESS-2025-11.md` (if significant)

### Scenario 3: User asks "What's the project status?"

**AI Agent should:**
1. ✅ Read `/Project_Plan/PROJECT-STATUS-2025-11.md`
2. ✅ Read `/docs/IMPLEMENTATION-PROGRESS-2025-11.md`
3. ✅ Summarize current state, completion %, priorities

### Scenario 4: User asks "Plan new feature X"

**AI Agent should:**
1. ✅ Read `/Project_Plan/PROJECT-ROADMAP.md` → Check timeline
2. ✅ Read `/Project_Plan/features/FEATURE-GAP-ANALYSIS.md` → Check if exists
3. ✅ If new → Add to FEATURE-GAP-ANALYSIS.md
4. ✅ Create spec in `/Project_Plan/features/` (if complex)
5. ✅ Do NOT implement yet - wait for user approval

---

## 🔄 MAINTENANCE CHECKLIST FOR AI AGENTS

### Daily
- [ ] Read `/docs/WEBSITE-COMPLETION-CHECKLIST.md` for today's tasks
- [ ] Update checklist as tasks complete

### After Each Feature
- [ ] Create completion log in `/docs/[Subsystem]/`
- [ ] Update `/docs/IMPLEMENTATION-PROGRESS-2025-11.md`
- [ ] Update `/Project_Plan/features/FEATURE-GAP-ANALYSIS.md`

### After Major Milestones (e.g., Week 1 done)
- [ ] Create `/PROJECT-UPDATE-[DATE].md` at root
- [ ] Update `/Project_Plan/PROJECT-STATUS-2025-11.md`
- [ ] Update `/Project_Plan/PROJECT-ROADMAP.md` (if timeline changed)

### Monthly
- [ ] Review `/docs/IMPLEMENTATION-PROGRESS-2025-11.md` for completeness
- [ ] Archive old bug fix logs to `/docs/bugs_fix/archive/`
- [ ] Update `/Project_Plan/CHANGELOG.md` with version changes

---

## 📚 REQUIRED READING FOR AI AGENTS

**Before ANY work, read these in order:**

1. **PROJECT-STATUS-2025-11.md** (5 min)  
   → Understand current state

2. **FEATURE-GAP-ANALYSIS.md** (10 min)  
   → Know what's complete, what's pending

3. **DOCUMENTATION-STRUCTURE.md** (5 min)  
   → Understand this guide

4. **WEBSITE-COMPLETION-CHECKLIST.md** (5 min)  
   → See current priorities

**Total:** 25 minutes to full context

---

## 🎯 SUCCESS METRICS

**AI Agent is doing well if:**
- ✅ All new docs in correct folder
- ✅ Progress logs updated after features
- ✅ No duplicate documentation
- ✅ Feature status accurate in FEATURE-GAP-ANALYSIS.md
- ✅ File names follow conventions
- ✅ Cross-references between docs

**AI Agent needs improvement if:**
- ❌ Creating docs in wrong folder
- ❌ Not checking status before implementing
- ❌ Not updating progress logs
- ❌ Using inconsistent file names
- ❌ Creating redundant documentation

---

## 📞 WHEN TO ASK USER

**Ask user when:**
- ❓ Feature not in FEATURE-GAP-ANALYSIS.md (new feature?)
- ❓ Unclear if doc belongs in `/docs` or `/Project_Plan`
- ❓ Major architecture change needed
- ❓ Found conflicting information in docs
- ❓ User request ambiguous

**Do NOT ask when:**
- ✅ File location clear from this guide
- ✅ Feature already planned (just implement)
- ✅ Standard bug fix (just fix + log)

---

## 🔗 QUICK LINKS

**Most Important Files:**
- 📊 [Project Status](/Project_Plan/PROJECT-STATUS-2025-11.md)
- 🎯 [Feature Gap Analysis](/Project_Plan/features/FEATURE-GAP-ANALYSIS.md)
- 📝 [Implementation Progress](/docs/IMPLEMENTATION-PROGRESS-2025-11.md)
- ✅ [Completion Checklist](/docs/WEBSITE-COMPLETION-CHECKLIST.md)
- 📂 [Documentation Structure](/Project_Plan/DOCUMENTATION-STRUCTURE.md)

**Reference:**
- 🗺️ [Roadmap](/Project_Plan/PROJECT-ROADMAP.md)
- 📋 [Components](/Project_Plan/COMPONENTS.md)
- 🏗️ [Architecture](/Project_Plan/architecture/)

---

**Last Updated:** November 17, 2025  
**Version:** 1.0  
**Next Review:** December 1, 2025
