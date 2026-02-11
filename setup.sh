#!/bin/bash
# ═══════════════════════════════════════
# DEAL COMMAND — Setup Script
# Run: chmod +x setup.sh && ./setup.sh
# ═══════════════════════════════════════

set -e

echo ""
echo "  ╔═══════════════════════════╗"
echo "  ║     DEAL COMMAND v9.0     ║"
echo "  ║   Setup & Configuration   ║"
echo "  ╚═══════════════════════════╝"
echo ""

# 1. Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Install from https://nodejs.org (v18+)"
  exit 1
fi
echo "✅ Node.js $(node -v)"

# 2. Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"

# 3. Check for .env.local
if [ ! -f .env.local ]; then
  echo ""
  echo "⚙️  Creating .env.local..."
  echo "   You need your Supabase project credentials."
  echo "   Get them from: Supabase Dashboard → Settings → API"
  echo ""
  read -p "   SUPABASE_URL (https://xxx.supabase.co): " SUPA_URL
  read -p "   SUPABASE_ANON_KEY: " SUPA_KEY

  cat > .env.local << EOF
NEXT_PUBLIC_SUPABASE_URL=$SUPA_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=$SUPA_KEY
EOF
  echo "   ✅ .env.local created"
else
  echo "✅ .env.local exists"
fi

# 4. Database setup reminder
echo ""
echo "════════════════════════════════════════"
echo "  DATABASE SETUP (manual step)"
echo "════════════════════════════════════════"
echo ""
echo "  1. Go to Supabase Dashboard → SQL Editor"
echo "  2. Run: supabase/schema.sql"
echo "  3. Go to Authentication → Settings:"
echo "     - Enable email/password sign-up"
echo "     - (Optional) Disable email confirmation for dev"
echo "  4. Start the app: npm run dev"
echo "  5. Sign up at http://localhost:3000/login"
echo "  6. Copy your user UUID from Authentication → Users"
echo "  7. In seed.sql, replace YOUR_USER_ID with your UUID"
echo "  8. Run seed.sql in SQL Editor"
echo ""
echo "════════════════════════════════════════"
echo ""

# 5. Start dev server
read -p "Start dev server now? (y/n): " START
if [ "$START" = "y" ] || [ "$START" = "Y" ]; then
  echo ""
  echo "🚀 Starting Deal Command..."
  echo "   → http://localhost:3000"
  echo ""
  npm run dev
fi
