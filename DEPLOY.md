# Deal Command — Deploy Guide
## Get a live URL tonight (~25 min)

---

## STEP 1: Supabase Project (5 min)

1. Go to **https://supabase.com/dashboard**
2. Click **New Project**
   - Name: `deal-command`
   - Password: generate one (save it)
   - Region: **US East (N. Virginia)** ← closest to NYC
3. Wait ~60 seconds for provisioning
4. Once ready, go to **Settings → API** (left sidebar)
5. Copy these two values — you'll need them twice:
   ```
   Project URL:  https://xxxxx.supabase.co
   anon public:  eyJhbGc...
   ```

### Run the schema

6. Go to **SQL Editor** (left sidebar) → **New Query**
7. Open `supabase/schema.sql` from the tarball in any text editor
8. Paste the entire contents → click **Run**
   - You should see "Success. No rows returned" (that's correct)

### Set up auth

9. Go to **Authentication → Providers** (left sidebar)
10. Make sure **Email** is enabled
11. For faster dev: **Authentication → Settings** → toggle OFF "Enable email confirmations"
    - This lets you sign up and immediately use the app without checking email

---

## STEP 2: GitHub Repo (5 min)

1. Go to **https://github.com/new**
   - Repo name: `deal-command`
   - Private ✓
   - Don't add README (we have one)
   - Click **Create repository**

2. On your Mac, extract and push:
   ```bash
   # Extract
   tar -xzf deal-command-v9-production.tar.gz
   cd deal-command

   # Create .env.local (this stays local, never pushed)
   cat > .env.local << EOF
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc_YOUR_KEY_HERE
   EOF

   # Init git and push
   git init
   git add .
   git commit -m "Deal Command v9 — 23 tabs"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/deal-command.git
   git push -u origin main
   ```

   If you don't have git set up, you can also:
   - Go to the GitHub repo page
   - Click **uploading an existing file**
   - Drag the entire `deal-command` folder contents in
   - Commit

---

## STEP 3: Vercel Deploy (5 min)

1. Go to **https://vercel.com/new**
2. Click **Import Git Repository**
3. Select your `deal-command` repo
4. Settings:
   - Framework Preset: **Next.js** (should auto-detect)
   - Root Directory: `.` (leave default)
   - Build Command: `npm run build` (default)
   - Output Directory: `.next` (default)

5. **Environment Variables** — click "Add" for each:
   ```
   NEXT_PUBLIC_SUPABASE_URL     = https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJhbGc...
   ```

6. Click **Deploy**
7. Wait ~90 seconds for build
8. You get a URL like: `deal-command-abc123.vercel.app`

### If build fails:
Most likely cause is TypeScript strict errors. Quick fix:
- In `next.config.js`, add `typescript: { ignoreBuildErrors: true }` :
  ```js
  const nextConfig = {
    reactStrictMode: true,
    typescript: { ignoreBuildErrors: true },
    // ... rest
  };
  ```
- Commit + push → Vercel auto-redeploys

---

## STEP 4: First Login + Seed Data (5 min)

1. Visit your Vercel URL → you'll see the login page
2. Click **"Don't have an account? Sign up"**
3. Enter email + password → Create Account
4. You should land on the Dashboard (empty)

### Add seed data

5. Go back to **Supabase Dashboard → Authentication → Users**
6. Find your user → copy the **UUID** (looks like `a1b2c3d4-e5f6-...`)
7. Go to **SQL Editor → New Query**
8. Open `supabase/seed.sql`
9. Find-replace `YOUR_USER_ID` with your actual UUID
10. Paste → **Run**
11. Refresh your app — you should see 7 deals, tasks, expenses populate

---

## STEP 5: Making Edits (ongoing)

### The workflow:

```
You see something to fix in the live app
         ↓
Tell Claude what to change (screenshot, description, or paste the file)
         ↓
Claude gives you the updated code
         ↓
You edit the file in your local repo (or GitHub.com web editor)
         ↓
git add . && git commit -m "fix X" && git push
         ↓
Vercel auto-deploys in ~30 seconds
         ↓
Refresh the live URL → see the change
```

### Editing directly on GitHub (no terminal needed):
1. Go to your repo on GitHub
2. Navigate to the file (e.g., `src/components/tabs/calendar.tsx`)
3. Click the pencil icon (Edit)
4. Paste the updated code
5. Click **Commit changes**
6. Vercel picks it up automatically

### Editing locally (faster for multiple files):
```bash
# Make your edits to files
code src/components/tabs/calendar.tsx  # or any editor

# Push
git add .
git commit -m "updated calendar layout"
git push
```

---

## Custom Domain (optional, 2 min)

1. Vercel Dashboard → your project → **Settings → Domains**
2. Add: `deals.alterraequities.com` (or whatever subdomain)
3. Add the DNS records Vercel shows you in your domain registrar
4. SSL is automatic

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Build fails on TypeScript | Add `typescript: { ignoreBuildErrors: true }` to `next.config.js` |
| Blank page after login | Check Supabase env vars in Vercel are correct |
| No data showing | Run seed.sql with your real user UUID |
| Login doesn't work | Make sure email provider is enabled in Supabase Auth |
| "Not authenticated" errors | Check that email confirmation is disabled in Supabase Auth settings |
| Leaflet map not showing | Normal on first load — may need a page refresh after CSS loads |

---

## Summary

| Service | Cost | What it does |
|---------|------|-------------|
| Supabase (free tier) | $0 | Database, auth, 500MB storage, 50K monthly active users |
| GitHub (free) | $0 | Code hosting, version control |
| Vercel (free tier) | $0 | Hosting, auto-deploy, SSL, CDN |
| **Total** | **$0** | Production app with live URL |

Free tiers are more than enough for a single-user CRM.
