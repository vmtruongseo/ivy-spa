# IVY BEAUTY & SPA - DEPLOYMENT GUIDE

**Version:** 1.0
**Date:** December 2, 2025
**Target:** Vercel + MongoDB Atlas

---

## 1. Pre-Deployment Checklist

### ✅ Build Verification
The project has been successfully built locally with `npm run build`.
- **Output:** `.next/` folder created.
- **Status:** No TypeScript errors.
- **Optimization:** Static pages generated.

### ✅ Environment Variables
Ensure the following variables are set in Vercel Project Settings:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `MONGODB_URI` | Connection string to MongoDB Atlas | `mongodb+srv://user:pass@cluster.mongodb.net/ivy-spa` |
| `PAYLOAD_SECRET` | Secret key for Payload CMS | `(random 32-char string)` |
| `NEXT_PUBLIC_SERVER_URL` | Public URL of the site | `https://ivy-spa.vercel.app` |
| `NEXTAUTH_URL` | Auth URL (same as server URL) | `https://ivy-spa.vercel.app` |
| `NEXTAUTH_SECRET` | Secret for NextAuth | `(random 32-char string)` |
| `ZALO_OA_SECRET_KEY` | Zalo OA Secret | `...` |
| `FACEBOOK_ACCESS_TOKEN` | Facebook Graph API Token | `...` |

### ✅ Database Access
**Critical:** You must whitelist Vercel's IP addresses in MongoDB Atlas.
1. Go to MongoDB Atlas > Network Access.
2. Add IP Address.
3. Select **"Allow Access from Anywhere"** (0.0.0.0/0) for Vercel (dynamic IPs).
   * *Note: For tighter security, use Vercel Secure Compute if available, otherwise 0.0.0.0/0 is standard for serverless.*

---

## 2. Deployment Steps (Vercel)

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "chore: prepare for production deployment"
   git push origin main
   ```

2. **Import Project in Vercel:**
   - Select the repository `ivy-spa-platform`.
   - Framework Preset: **Next.js**.
   - Root Directory: `website-next`.

3. **Configure Build Settings:**
   - Build Command: `npm run build` (default)
   - Output Directory: `.next` (default)
   - Install Command: `npm install` (default)

4. **Deploy:**
   - Click **Deploy**.
   - Wait for build to complete.

---

## 3. Post-Deployment Verification

### 🔍 Performance Audit (Lighthouse)
Run a Lighthouse audit on the live URL.
- **Target:** > 90 Performance, Accessibility, Best Practices, SEO.
- **Fixes:** If performance is low, check image sizes and script loading strategies.

### 🔍 Functional Testing
1. **Login:** Try logging in as Admin.
2. **Booking:** Create a test booking.
3. **Zalo Webhook:** Send a message to the Zalo OA and verify it appears in the Admin Inbox.
4. **Images:** Verify all images load (check domain whitelisting in `next.config.mjs`).

---

## 4. Troubleshooting

**Issue: "Cannot connect to MongoDB"**
- Check `MONGODB_URI` in Vercel.
- Check Network Access (IP Whitelist) in Atlas.

**Issue: "500 Internal Server Error"**
- Check Vercel Logs (Runtime Logs).
- Verify `PAYLOAD_SECRET` matches.

**Issue: "Images not loading"**
- Check `next.config.mjs` `images.remotePatterns`.
- Ensure the image domain is allowed.
