# 🧪 AI FUNCTION CALLING - QUICK TEST GUIDE

## 🚀 TL;DR - 3 CRITICAL FIXES COMPLETED

1. ✅ **System Prompt:** Changed from "customer support chatbot" → "staff workflow assistant"
2. ✅ **Session ID:** Added `conversationId` to track multi-turn conversations
3. ✅ **Timing Logic:** VERIFIED correct (no changes needed - already waits for function results)

**Server Status:** ✅ RUNNING on http://localhost:3000  
**Next Action:** USER TESTING REQUIRED

---

## ⚡ QUICK TEST (5 minutes)

**Open:** http://localhost:3000/webapp/ai/chat

### Test 1: Staff List (Previously Failed ❌)
```
Query: "danh sách staff của all ivy spa location"

✅ EXPECTED: List of staff members across all locations
❌ OLD BUG: "I cannot provide a list of staff members, my access is limited"

If still fails → System prompt not loaded (restart server)
```

### Test 2: Today's Schedule
```
Query: "show me today's schedule"

✅ EXPECTED: List of bookings OR "No bookings scheduled for today"
❌ FAIL: Generic response without calling getTodayBookings()

If fails → Check database has bookings data
```

### Test 3: Weekly Bookings (Previously Failed ❌)
```
Query: "booking schedule this week all location ivy"

✅ EXPECTED: List of bookings for current week across all locations
❌ OLD BUG: "It seems there was an issue retrieving the booking schedule"

If fails → Date calculation issue OR empty database
```

### Test 4: Staff Profile (Previously No Response ❌)
```
Query: "show me my profile"

✅ EXPECTED: Name, email, role, skills, certifications, etc.
❌ OLD BUG: No response or error

If fails → getStaffProfile not called OR userId mismatch
```

### Test 5: Product Recommendations (Previously Failed ❌)
```
Query: "what products do I usually recommend?"

✅ EXPECTED: Top 5 products with counts + revenue
❌ OLD BUG: "There was an error retrieving your preferences"

If fails → Empty orders/bookings data OR staff field not populated
```

---

## 🔍 HOW TO VERIFY FIX WORKED

### Verification 1: System Prompt Change
**Test Query:** `"danh sách staff của all ivy spa location"`

**OLD Response (Bug):**
> "I cannot provide a list of staff members across all IVY Spa locations. My access is limited to Canada booking and customer data..."

**NEW Response (Fixed):**
> "🔍 Calling function: getAllStaff...  
> ✅ Data retrieved. Processing...  
> Here is the complete staff directory across all IVY Spa locations:  
> 1. Emma Chen - Therapist - Downtown Toronto  
> 2. Sarah Lee - Manager - Vancouver  
> ..."

**How to Know it's Fixed:**
- ✅ AI NEVER says "I cannot access staff data"
- ✅ AI NEVER says "My access is limited"
- ✅ AI calls `getAllStaff()` function automatically

---

### Verification 2: Session ID Management
**Check Response JSON:**
```json
{
  "success": true,
  "response": "...",
  "conversationId": "conv_1733445600_abc123" // ✅ NEW FIELD
}
```

**Check Audit Logs:** http://localhost:3000/webapp/ai/audit-logs
- ✅ Each query has `conversationId` in metadata
- ✅ All queries in same conversation share same `conversationId`
- ✅ Can filter logs by `conversationId` to see full conversation thread

---

### Verification 3: Function Call Timing (Should Already Work)
**Test Query:** `"booking schedule this week all location ivy"`

**Correct Flow:**
1. User sends query
2. AI detects need for `getBookingsByDateRange()`
3. AI calculates dates: startDate = "2025-12-02", endDate = "2025-12-08"
4. Function executes → Returns booking data
5. AI analyzes results → Formats response
6. User sees: "Found X bookings from Dec 2 to Dec 8 across all locations: [list]"

**Incorrect Flow (Bug):**
1. User sends query
2. AI shows "🔍 Calling function..."
3. AI shows "✅ Data retrieved. Processing..."
4. AI responds with: "It seems there was an issue retrieving..." ❌

**Root Cause if Incorrect:**
- NOT a timing issue (code is correct)
- ACTUAL issue: Function returned error string instead of data
- Debug: Check server logs for error details

---

## 🐛 TROUBLESHOOTING

### Issue: "I cannot access staff data" (Still Appearing)
**Cause:** System prompt not reloaded after server restart

**Fix:**
1. Kill all Node processes
2. Wait 5 seconds
3. Restart: `npm run dev`
4. Wait for "Ready on http://0.0.0.0:3000"
5. Test again

---

### Issue: Function Called But Returns Error
**Example:** "It seems there was an issue retrieving..."

**Debugging Steps:**
1. Open server terminal (Terminal ID: 481acd1f-1804-4767-bd81-b03e24a043d2)
2. Look for `[Function Call] functionName(args)`
3. Look for `[Function Result] Error: ...` or `"error": "..."`
4. Check if database has data (http://localhost:3000/admin)

**Common Causes:**
- ❌ Empty database (no bookings/orders/staff)
- ❌ Date calculation wrong ("last week" → incorrect startDate/endDate)
- ❌ PayloadCMS query syntax error (e.g., location filter)
- ❌ Missing staff field in orders/bookings

---

### Issue: Vietnamese Queries Not Working
**Example:** "danh sách staff" → No response or English response

**Cause:** Language detection in system prompt not applied

**Fix:**
1. Check system prompt has: `language === 'vi' ? 'Vietnamese' : ...`
2. Check request body includes: `"language": "vi"`
3. If client doesn't send language → AI defaults to English
4. Add language detection in client-side (browser language or user preference)

---

## 📊 TESTING RESULTS TEMPLATE

**Copy this to your test results document:**

```markdown
## Test Results - Dec 5, 2025

### Test 1: Staff List (Vietnamese)
- Query: "danh sách staff của all ivy spa location"
- Status: ✅ PASS / ❌ FAIL
- Function Called: getAllStaff(location='all')
- Response Summary: [paste first 2 lines]
- conversationId: conv_1733445600_abc123

### Test 2: Today's Schedule
- Query: "show me today's schedule"
- Status: ✅ PASS / ❌ FAIL
- Function Called: getTodayBookings()
- Response Summary: [paste first 2 lines]
- conversationId: conv_1733445600_xyz789

### Test 3: Weekly Bookings
- Query: "booking schedule this week all location ivy"
- Status: ✅ PASS / ❌ FAIL
- Function Called: getBookingsByDateRange(startDate, endDate, location)
- Response Summary: [paste first 2 lines]
- conversationId: [same as Test 2 if same conversation]

### Test 4: Staff Profile
- Query: "show me my profile"
- Status: ✅ PASS / ❌ FAIL
- Function Called: getStaffProfile(staffId='me')
- Response Summary: [paste first 2 lines]
- conversationId: [generate new or use existing]

### Test 5: Product Recommendations
- Query: "what products do I usually recommend?"
- Status: ✅ PASS / ❌ FAIL
- Function Called: getStaffPreferences(staffId='me')
- Response Summary: [paste first 2 lines]
- conversationId: [generate new or use existing]

### Overall Results
- Total Tests: 5
- Passed: X
- Failed: Y
- Pass Rate: X%

### Critical Bugs Found
1. [Bug description if any]
2. [Bug description if any]

### Next Steps
- [ ] Fix identified bugs
- [ ] Re-test failed queries
- [ ] Production deployment (if 100% pass)
```

---

## 🎯 SUCCESS CRITERIA

### Minimum Viable Fix (Must Have)
- ✅ AI NEVER says "I cannot access staff data"
- ✅ AI NEVER says "My access is limited"
- ✅ All responses include `conversationId`
- ✅ Audit logs show `conversationId` in metadata

### Ideal State (Nice to Have)
- ✅ All 5 test queries return correct data
- ✅ Vietnamese queries work same as English
- ✅ Multi-step queries merge results (e.g., service + bookings)
- ✅ Error messages are specific (not generic "issue retrieving")

---

## 📞 NEED HELP?

**If 3+ tests fail:**
- Provide `conversationId` from failing queries
- Provide exact AI responses (copy entire conversation)
- Check audit logs: http://localhost:3000/webapp/ai/audit-logs
- Check server logs (last 50 lines from terminal)

**If specific function fails:**
- Check database has data: http://localhost:3000/admin
- Check server logs for `[Function Call]` and `[Function Result]`
- Add debug logging to function (see AI-FUNCTION-CALLING-FIX-SUMMARY.md)

---

**Server Running:** http://localhost:3000 (Terminal ID: 481acd1f-1804-4767-bd81-b03e24a043d2)  
**AI Chat Interface:** http://localhost:3000/webapp/ai/chat  
**Audit Logs:** http://localhost:3000/webapp/ai/audit-logs  
**Admin Panel:** http://localhost:3000/admin

**Last Updated:** Dec 5, 2025 13:35 EST
