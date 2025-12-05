# AI Function Calling - Manual Test Guide

**Date:** December 4, 2025  
**Status:** ✅ Implementation Complete - Ready for Testing

---

## 📋 What Was Implemented

1. **OpenAI Function Calling** (+340 lines of code)
2. **getTodayBookings()** - Calls `/api/bookings`
3. **getTodayOrders()** - Calls `/api/orders`
4. **Function calling loop** (max 5 iterations)
5. **Conditional system prompt** (honest about capabilities)

---

## 🧪 Manual Testing Steps

### 1️⃣ Open AI Chat Page

**URL:** `http://localhost:3000/webapp/ai/chat`

### 2️⃣ Test Booking Query

**Input:** `show me today's schedule`

**✅ Expected Behavior:**
- AI should call `getTodayBookings()` function
- You should see **real booking data** from database
- **NO** mock data like "45 appointments" or "[X] appointments"

**❌ Wrong Behavior (if bug NOT fixed):**
- AI says "45 appointments" or "[Location 1 Name]"
- Shows template placeholders instead of real data

### 3️⃣ Test Order Query

**Input:** `what's today's revenue?`

**✅ Expected Behavior:**
- AI should call `getTodayOrders()` function
- You should see **real revenue total** from database
- Format: "$XXX.XX CAD" with real numbers

**❌ Wrong Behavior (if bug NOT fixed):**
- AI makes up revenue numbers
- Shows generic response without real data

### 4️⃣ Test Location Filter

**Input:** `show me bookings for downtown spa`

**✅ Expected Behavior:**
- AI should call `getTodayBookings()` with location parameter
- Shows only bookings for specified location
- Real customer names and times

### 5️⃣ Test Empty Data

**Input:** `show me tomorrow's schedule` (on a day with no bookings)

**✅ Expected Behavior:**
- AI should say "No bookings found for tomorrow"
- **NOT** make up fake bookings

### 6️⃣ Test Knowledge Base (No Function Call)

**Input:** `what services do you offer for acne treatment?`

**✅ Expected Behavior:**
- AI should answer from knowledge base
- **NO** function call needed (service info is static)
- Lists relevant services

---

## 📊 Check Function Calls in Console

**Open Browser DevTools:** Press `F12` → Console tab

**Look for these logs when AI processes your message:**
```
[Function Call] getTodayBookings({"location":"all"})
[Function Result] {"totalBookings":12,"bookings":[...]...}
```

**If you see these logs →** Function calling is working! ✅  
**If you DON'T see these logs →** Function calling not triggering ❌

---

## 🔍 Verify No Hallucination

### ❌ RED FLAGS (indicates bug NOT fixed):
- Numbers in square brackets: `[X]`, `[Location 1 Name]`
- Generic placeholders: "45 appointments", "many bookings"
- Template text: "[Customer Name]", "[Service]"

### ✅ GOOD SIGNS (indicates bug IS fixed):
- Real customer names: "Sarah Johnson", "Mike Chen"
- Real times: "9:00 AM", "2:30 PM"
- Real services: "Hydrating Facial", "Acne Treatment"
- Real totals: "$1,234.56 CAD" (actual number from database)

---

## ✅ After Testing

### If all tests pass:
1. Update todo list: Mark "Test AI Function Calling" as **completed**
2. Update `PROJECT-STATUS-CURRENT.md`: Change status from "TESTING REQUIRED" to "✅ RESOLVED"
3. Celebrate! 🎉 Critical bug is fixed

### If tests fail:
1. Note which queries failed
2. Check browser console for errors
3. Check server logs for API errors
4. Report findings for further debugging

---

## 📌 Quick Start

1. ✅ Server is running at: `http://localhost:3000`
2. 🔗 Open: `http://localhost:3000/webapp/ai/chat`
3. 🔑 Login if needed (use your admin account)
4. 💬 Start chatting and test the queries above
5. 👀 Observe AI's responses for real data vs. hallucinations

---

## 🔧 Troubleshooting

### Server not responding?
```powershell
# Restart server
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
cd "c:\Khach hang\IVY spa\website-next"
npm run dev
```

### API returns error?
- Check if OpenAI API key is configured in `.env.local`
- Check if MongoDB is running and connected
- Check server logs for detailed error messages

### No function calls happening?
- Check browser console for errors
- Verify OpenAI model is `gpt-4o` (not `o1-preview` which doesn't support functions)
- Check if request includes `provider: "openai"` parameter

---

**Ready for testing! 🚀**

Server Status: ✅ Running  
AI Chat URL: http://localhost:3000/webapp/ai/chat
