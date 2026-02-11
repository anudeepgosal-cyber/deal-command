'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard, Brain, CheckCircle2, Calendar,
  Map, Target, List, Phone,
  Briefcase, FileUp, FilePlus2, FolderOpen,
  DollarSign, BarChart3, Mail,
  CreditCard, PieChart, Flag,
  Linkedin, Maximize2, Minimize2,
  ChevronLeft, ChevronRight, LogOut,
} from 'lucide-react'
import { useLoadData } from '@/lib/hooks/use-load-data'
import { useAppStore } from '@/lib/store'
import { DashboardTab } from '@/components/tabs/dashboard'
import { BrainDumpTab } from '@/components/tabs/brain-dump'
import { TasksTab } from '@/components/tabs/tasks'
import { CalendarTab } from '@/components/tabs/calendar'
import { CanvassListsTab } from '@/components/tabs/canvass-lists'
import { CanvasModeTab } from '@/components/tabs/canvas-mode'
import { ActiveDealsTab } from '@/components/tabs/active-deals'
import { PipelineTab } from '@/components/tabs/pipeline'
import { RevenueTab } from '@/components/tabs/revenue'
import { MapViewTab } from '@/components/tabs/map-view'
import { ExpensesTab } from '@/components/tabs/expenses'
import { PnLTab } from '@/components/tabs/pnl'
import { TaxPlanningTab } from '@/components/tabs/tax-planning'
import { CashFlowTab } from '@/components/tabs/cash-flow'
import { AcquisitionsTab } from '@/components/tabs/acquisitions'
import { DeliverablesTab } from '@/components/tabs/deliverables'
import { DocGeneratorTab } from '@/components/tabs/doc-generator'
import { ValuationTab } from '@/components/tabs/valuation'
import { PersonalFinanceTab } from '@/components/tabs/personal-finance'
import { DealFoldersTab } from '@/components/tabs/deal-folders'
import { ReportGenTab } from '@/components/tabs/report-gen'
import { EmailTab } from '@/components/tabs/email'
import { LinkedInTab } from '@/components/tabs/linkedin'

// ─── Sidebar Config ───
const SECTIONS = [
  {
    label: 'OPERATE',
    tabs: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'braindump', label: 'Brain Dump', icon: Brain },
      { id: 'tasks', label: 'Tasks', icon: CheckCircle2 },
      { id: 'calendar', label: 'Calendar', icon: Calendar },
    ],
  },
  {
    label: 'CANVASS',
    tabs: [
      { id: 'mapview', label: 'Map View', icon: Map },
      { id: 'acquisitions', label: 'Acquisitions', icon: Target },
      { id: 'canvass', label: 'Canvass Lists', icon: List },
      { id: 'canvasmode', label: 'Canvas Mode', icon: Phone },
    ],
  },
  {
    label: 'DEALS',
    tabs: [
      { id: 'activedeals', label: 'Active Deals', icon: Briefcase },
      { id: 'deliverables', label: 'Deliverables', icon: FileUp },
      { id: 'docgen', label: 'Doc Generator', icon: FilePlus2 },
      { id: 'dealfolders', label: 'Deal Folders', icon: FolderOpen },
      { id: 'valuation', label: 'Valuation', icon: DollarSign },
      { id: 'reportgen', label: 'Report Gen', icon: BarChart3 },
      { id: 'email', label: 'Email', icon: Mail },
      { id: 'pipeline', label: 'Pipeline', icon: BarChart3 },
    ],
  },
  {
    label: 'BUSINESS',
    tabs: [
      { id: 'revenue', label: 'Revenue & GCI', icon: DollarSign },
      { id: 'expenses', label: 'Expenses', icon: CreditCard },
      { id: 'pnl', label: 'P&L', icon: PieChart },
      { id: 'cashflow', label: 'Cash Flow', icon: BarChart3 },
      { id: 'tax', label: 'Tax Planning', icon: Flag },
      { id: 'pfs', label: 'Personal Finance', icon: DollarSign },
    ],
  },
  {
    label: 'SOCIAL',
    tabs: [
      { id: 'linkedin', label: 'LinkedIn', icon: Linkedin },
    ],
  },
]

const ALL_TABS = SECTIONS.flatMap((s) => s.tabs)

export default function AppPage() {
  const [tab, setTab] = useState('dashboard')
  const [collapsed, setCollapsed] = useState(false)
  const [focusMode, setFocusMode] = useState(false)
  const router = useRouter()
  const supabase = createClient()
  const { isLoading } = useAppStore()

  // Load all data from Supabase
  useLoadData()

  const activeTab = ALL_TABS.find((t) => t.id === tab)

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* ─── SIDEBAR ─── */}
      {!focusMode && (
        <aside
          className="flex flex-col border-r border-border bg-bg-sidebar transition-all duration-150"
          style={{ width: collapsed ? 48 : 190, minWidth: collapsed ? 48 : 190 }}
        >
          {/* Logo */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center gap-2 border-b border-border px-3 py-2.5 text-left hover:bg-bg-secondary/30"
          >
            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-copper to-copper-muted text-[10px] font-bold text-white">
              DC
            </div>
            {!collapsed && (
              <div>
                <div className="text-xs font-semibold text-text-primary">
                  Deal Command
                </div>
                <div className="text-[7px] uppercase tracking-widest text-text-invisible">
                  v0.1
                </div>
              </div>
            )}
          </button>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto px-1 py-1">
            {SECTIONS.map((section) => (
              <div key={section.label}>
                {!collapsed ? (
                  <div className="px-2 pb-0.5 pt-3 text-[7px] font-semibold uppercase tracking-[0.12em] text-text-invisible">
                    {section.label}
                  </div>
                ) : (
                  <div className="mx-2 my-1 h-px bg-border" />
                )}
                {section.tabs.map((t) => {
                  const Icon = t.icon
                  const isActive = tab === t.id
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      className={`relative flex w-full items-center gap-1.5 rounded px-2 py-1 text-[10px] transition ${
                        isActive
                          ? 'border border-border-light bg-bg-tertiary font-medium text-text-primary'
                          : 'border border-transparent text-text-faint hover:text-text-dim'
                      } ${collapsed ? 'justify-center' : ''}`}
                    >
                      {isActive && (
                        <div className="absolute left-0 top-1/2 h-2.5 w-0.5 -translate-y-1/2 rounded-r bg-copper" />
                      )}
                      <Icon
                        size={16}
                        className={`flex-shrink-0 ${isActive ? 'text-copper' : ''}`}
                      />
                      {!collapsed && t.label}
                    </button>
                  )
                })}
              </div>
            ))}
          </nav>

          {/* Sidebar footer */}
          <div className="border-t border-border px-2 py-2">
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-1.5 rounded px-2 py-1 text-[9px] text-text-ghost hover:text-danger"
            >
              <LogOut size={12} />
              {!collapsed && 'Sign Out'}
            </button>
          </div>
        </aside>
      )}

      {/* ─── MAIN ─── */}
      <main className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-10 min-h-[40px] items-center border-b border-border px-4">
          {focusMode && (
            <button
              onClick={() => setCollapsed(false)}
              className="mr-2 text-text-ghost hover:text-text-dim"
            >
              <ChevronRight size={14} />
            </button>
          )}
          <h1 className="text-sm font-semibold">{activeTab?.label}</h1>
          <div className="flex-1" />
          <button
            onClick={() => setFocusMode(!focusMode)}
            className={`flex items-center gap-1 rounded px-2 py-1 text-[9px] transition ${
              focusMode
                ? 'border border-copper/30 bg-copper/10 text-copper'
                : 'border border-border-light text-text-ghost hover:text-text-dim'
            }`}
          >
            {focusMode ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            {focusMode ? 'Exit Focus' : 'Focus'}
          </button>
          {isLoading && (
            <div className="text-3xs text-text-invisible animate-pulse">
              Loading...
            </div>
          )}
        </header>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          <TabContent tab={tab} />
        </div>
      </main>
    </div>
  )
}

// ─── Tab Router ───
function TabContent({ tab }: { tab: string }) {
  switch (tab) {
    case 'dashboard':
      return <DashboardTab />
    case 'braindump':
      return <BrainDumpTab />
    case 'tasks':
      return <TasksTab />
    case 'calendar':
      return <CalendarTab />
    case 'canvass':
      return <CanvassListsTab />
    case 'canvasmode':
      return <CanvasModeTab />
    case 'activedeals':
      return <ActiveDealsTab />
    case 'pipeline':
      return <PipelineTab />
    case 'revenue':
      return <RevenueTab />
    case 'mapview':
      return <MapViewTab />
    case 'expenses':
      return <ExpensesTab />
    case 'pnl':
      return <PnLTab />
    case 'tax':
      return <TaxPlanningTab />
    case 'cashflow':
      return <CashFlowTab />
    case 'acquisitions':
      return <AcquisitionsTab />
    case 'deliverables':
      return <DeliverablesTab />
    case 'docgen':
      return <DocGeneratorTab />
    case 'valuation':
      return <ValuationTab />
    case 'pfs':
      return <PersonalFinanceTab />
    case 'dealfolders':
      return <DealFoldersTab />
    case 'reportgen':
      return <ReportGenTab />
    case 'email':
      return <EmailTab />
    case 'linkedin':
      return <LinkedInTab />
    default: {
      const tabInfo = ALL_TABS.find((t) => t.id === tab)
      return (
        <div className="flex h-full items-center justify-center">
          <div className="max-w-sm rounded-lg border border-border bg-bg-secondary p-8 text-center">
            <div className="mb-2 text-2xl opacity-20">🏨</div>
            <div className="text-sm font-semibold text-text-dim">
              {tabInfo?.label}
            </div>
            <div className="mt-1 text-xs text-text-ghost">
              Coming next phase
            </div>
          </div>
        </div>
      )
    }
  }
}
