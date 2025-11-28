# 🚀 VERCEL DEPLOYMENT GUIDE (IVY SPA PLATFORM)

**Date:** November 28, 2025
**Project:** IVY Beauty & Spa Platform (Next.js + PayloadCMS)
**Target:** Vercel Serverless Functions

---

## 1. 📋 Prerequisites

Before deploying, ensure you have the following:

1.  **Vercel Account**: [Sign up here](https://vercel.com/signup).
2.  **MongoDB Atlas Database**:
    *   Vercel cannot connect to `localhost:27017`.
    *   You MUST use a cloud database (e.g., MongoDB Atlas).
    *   **Action**: Whitelist `0.0.0.0/0` in MongoDB Atlas Network Access (since Vercel IPs are dynamic).
3.  **Vercel Token**:
    *   You mentioned having a token in `.env`.
    *   Ensure it has permissions to deploy to your team/project.

---

## 2. ⚙️ Environment Variables Configuration

On Vercel, you must configure these variables in **Settings > Environment Variables**.

| Variable | Value Description | Example |
| :--- | :--- | :--- |
| `DATABASE_URI` | **CRITICAL:** Must be the MongoDB Atlas Connection String. | `mongodb+srv://user:pass@cluster.mongodb.net/ivyspa` |
| `MONGODB_URI` | Required for `lib/mongodb.ts` (Serverless connection pooling). | Same as `DATABASE_URI` |
| `PAYLOAD_SECRET` | Random string for session security. | `b3a9...` |
| `NEXT_PUBLIC_SERVER_URL` | The URL of your Vercel deployment. | `https://ivy-spa.vercel.app` |
| `NEXTAUTH_URL` | Same as Server URL. | `https://ivy-spa.vercel.app` |
| `NEXTAUTH_SECRET` | Random string for Auth.js. | `c4b1...` |
| `AUTH_TRUST_HOST` | Required for Vercel. | `true` |
| `CRON_SECRET` | Secret for cron jobs (if used). | `cron_secret_key` |

### ⚠️ Important Note on `DATABASE_URI`
Do **NOT** use `mongodb://localhost:27017` on Vercel. It will fail immediately.

---

## 3. 🚀 Deployment Methods

### Method A: Using Vercel CLI with Token (Manual/Script)

Since you have the `VERCEL_TOKEN` in your `.env`, you can use the Vercel CLI to deploy without logging in via the browser.

#### Step 1: Install Vercel CLI
```bash
npm i -g vercel
```

#### Step 2: Link Project (First Time Only)
Run this in your terminal to link your local folder to a Vercel project:
```bash
cd "c:\Khach hang\IVY spa\website-next"
vercel link
```
*Follow the prompts to select your team and project name.*

#### Step 3: Deploy to Production
Use the token to bypass login prompts:

```powershell
# PowerShell
$env:VERCEL_ORG_ID="<your-org-id>"
$env:VERCEL_PROJECT_ID="<your-project-id>"
vercel --prod --token=$env:VERCEL_TOKEN
```

*Note: You can find Org ID and Project ID in the `.vercel/project.json` file created after linking.*

### Method B: Git Integration (Recommended)

1.  Push your code to GitHub/GitLab.
2.  Go to Vercel Dashboard > **Add New Project**.
3.  Import the `ivy-spa-platform` repository.
4.  **CRITICAL STEP:** In the "Configure Project" screen:
    *   Find **Root Directory**.
    *   Click **Edit**.
    *   Select `website-next`.
    *   *Reason: This tells Vercel to ignore the rest of the repo and only build this folder.*
5.  Vercel will auto-detect Next.js.
6.  Paste your Environment Variables.
7.  Click **Deploy**.

### Method C: Vercel CLI (Manual Upload)

If you want to deploy from your local machine without Git:

1.  Open your terminal.
2.  **Navigate to the subfolder:**
    ```powershell
    cd "c:\Khach hang\IVY spa\website-next"
    ```
3.  Run the deploy command:
    ```powershell
    vercel
    ```
    *   *Note: This will only upload the contents of `website-next`.*

---

## 4. 📦 Data Migration (Local -> Atlas)

Since Vercel cannot access your local Docker database, you must migrate your data to MongoDB Atlas.

**We have created a script to automate this:**

1.  Ensure your local Docker MongoDB is running.
2.  Run the migration script:
    ```bash
    npx tsx src/scripts/migrate-local-to-atlas.ts
    ```
3.  **Result:** All collections (Users, Services, Bookings, etc.) are now copied to your Atlas cluster.

---

## 5. 🛠️ Configuration Files Check

### `next.config.mjs`
Ensure `output: 'standalone'` is set (already verified in your project).

```javascript
const nextConfig = {
  output: 'standalone',
  // ...
}
```

### `package.json`
Ensure the build script is standard:
```json
"scripts": {
  "build": "next build",
  // ...
}
```

---

## 5. 🚨 Troubleshooting Common Issues

### Issue 1: "MongooseServerSelectionError: connect ECONNREFUSED"
*   **Cause:** App is trying to connect to `localhost` or MongoDB Atlas blocked the IP.
*   **Fix:** Update `DATABASE_URI` to the Atlas URL and whitelist `0.0.0.0/0` in Atlas.

### Issue 2: "500 Internal Server Error" on Images
*   **Cause:** `sharp` library issues or domain not whitelisted.
*   **Fix:** Your project already includes `sharp`, which is good. Ensure `images.remotePatterns` in `next.config.mjs` covers your image sources.

### Issue 3: Build Timeout
*   **Cause:** Generating too many static pages.
*   **Fix:** Vercel has a limit. If you hit this, consider using `export const dynamic = 'force-dynamic'` on heavy pages or increasing the timeout in Vercel settings (Pro plan).

---

## 6. 📝 Post-Deployment Verification

1.  **Visit the URL:** Check if the homepage loads.
2.  **Test Admin Panel:** Go to `/admin` and log in.
3.  **Test API:** Check `/api/health` (if exists) or a simple data fetch.
4.  **Check Logs:** In Vercel Dashboard > Logs, look for any runtime errors.
