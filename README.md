# Deal Command v9

**CRM for Hotel Investment Sales & Advisory**
Built for NYC-based hospitality CRE professionals. 23 tabs, dark UI, Supabase backend.

---

## Quick Start

```bash
# 1. Extract and install
tar -xzf deal-command-complete.tar.gz
cd deal-command
npm install

# 2. Create Supabase project
# → https://supabase.com/dashboard → New Project

# 3. Configure environment
cp .env.example .env.local
# Fill in your Supabase URL and anon key

# 4. Run schema + seed
# → Supabase Dashboard → SQL Editor → New Query
# → Paste contents of supabase/schema.sql → Run
# → Paste contents of supabase/seed.sql → Run
#    (replace YOUR_USER_ID after signing up)

# 5. Launch
npm run dev
# → http://localhost:3000
```

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

## Architecture

```
deal-command/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout, fonts, metadata
│   │   ├── page.tsx            # Main shell — sidebar + tab router
│   │   └── login/page.tsx      # Auth page
│   ├── components/
│   │   ├── tabs/               # 23 tab components
│   │   └── ui/                 # Shared UI components
│   ├── lib/
│   │   ├── store.ts            # Zustand state management
│   │   ├── dal.ts              # Data access layer (Supabase)
│   │   ├── utils.ts            # Formatters, categories, constants
│   │   ├── database.types.ts   # TypeScript types from Supabase
│   │   ├── hooks/              # Custom hooks
│   │   └── supabase/           # Supabase client + server
│   └── middleware.ts           # Auth middleware
├── supabase/
│   ├── schema.sql              # 20 tables with RLS + triggers
│   └── seed.sql                # Sample data (7 deals, 10 contacts, etc.)
├── tailwind.config.ts          # Design system tokens
├── package.json
└── .env.example
```

## Tab Inventory (23)

| Section    | Tab              | Features |
|-----------|------------------|----------|
| OPERATE   | Dashboard        | KPIs, activity metrics, pipeline, monthly forecast |
|           | Brain Dump       | Chat capture → auto-categorize → send to Tasks |
|           | Tasks            | Category filter, dormant queue, complete toggle |
|           | Calendar         | Day view, time grid, unscheduled sidebar |
| CANVASS   | Map View         | 35 NYC hotels, borough/key/owner filters |
|           | Acquisitions     | Buyer criteria cards, market/brand targeting |
|           | Canvass Lists    | Thesis-grouped tables, progress, outcomes |
|           | Canvas Mode      | Property cycling, 9 outcomes, notes persist |
| DEALS     | Active Deals     | Deal cards, listing/off-market filter |
|           | Deliverables     | Per-deal doc tracker, 12 doc types |
|           | Doc Generator    | 6 templates, variable merge, copy/export |
|           | Deal Folders     | Auto folder structure per deal |
|           | Valuation        | Income/Comps/Replacement, cap rate sensitivity |
|           | Report Gen       | OM, BOV, Pitch, Survey, 1-Pager, Closing Memo |
|           | Pipeline         | Horizontal Kanban, 11 stages |
|           | Email            | Inbox, threading, search, deal linking |
| BUSINESS  | Revenue & GCI    | Deal table, compensation waterfall |
|           | Expenses         | Category tracking, deductible flag |
|           | P&L              | Revenue vs expenses, monthly bars |
|           | Cash Flow        | In/out, running balance, runway |
|           | Tax Planning     | Quarterly estimates, SE tax, deductions |
|           | Personal Finance | Assets/liabilities, net worth, lender-ready |
| SOCIAL    | LinkedIn         | Post manager, content calendar, analytics |

## Design System

- **Background**: `#0e1117` (primary), `#131720` (secondary), `#161b24` (tertiary)
- **Accent**: `#c17f4e` (copper/bronze)
- **Text**: `#e2e4e9` (primary), `#c8ccd4` (secondary), `#5a6170` (ghost)
- **Fonts**: Inter (UI), JetBrains Mono (numbers/data)
- **Status**: Success `#5A9E68`, Danger `#C45650`, Warning `#E8A838`

## Data Model

All amounts stored in **cents** (integer). Frontend divides by 100 for display.
GCI auto-calculated via Postgres trigger on deal insert/update.
Row Level Security on all tables — each user sees only their data.

## Deploy to Vercel

```bash
npm run build
vercel deploy
# Set environment variables in Vercel dashboard
```

## Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (Auth + Postgres + RLS)
- Zustand (client state)
- Lucide React (icons)
