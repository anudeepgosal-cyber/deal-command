// ═══════════════════════════════════════
// DEAL COMMAND — Utility Helpers
// ═══════════════════════════════════════

// ─── Currency formatting ───
export function formatCurrency(cents: number): string {
  const dollars = cents / 100
  if (dollars >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(1)}M`
  if (dollars >= 1_000) return `$${(dollars / 1_000).toFixed(0)}K`
  return `$${dollars.toFixed(0)}`
}

export function formatDollars(dollars: number): string {
  if (dollars >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(1)}M`
  if (dollars >= 1_000) return `$${(dollars / 1_000).toFixed(0)}K`
  return `$${dollars.toFixed(0)}`
}

export function formatFullCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100)
}

// ─── GCI calculations ───
export function calcGrossGCI(
  salePrice: number,
  feeType: string,
  feeValue: number,
): number {
  // All values in cents
  if (feeType === 'percent') return Math.round(salePrice * feeValue / 100)
  return feeValue * 100 // flat fee stored as dollars, convert to cents
}

export function calcNetGCI(grossGCI: number, splitPercent: number): number {
  return Math.round(grossGCI * splitPercent / 100)
}

// ─── Task Categories ───
export const TASK_CATEGORIES = [
  { id: 'phone', label: 'Phone Call', color: '#4A90D9', icon: '📞', defaultMinutes: 15, keywords: ['call', 'dial', 'phone', 'ring'] },
  { id: 'text', label: 'Text', color: '#5BC4A8', icon: '💬', defaultMinutes: 5, keywords: ['text', 'whatsapp', 'message'] },
  { id: 'email', label: 'Email', color: '#7B8AB8', icon: '✉️', defaultMinutes: 10, keywords: ['email', 'send to', 'reply', 'mail'] },
  { id: 'underwrite', label: 'Underwriting', color: '#C45650', icon: '🧮', defaultMinutes: 120, keywords: ['proforma', 'underwrite', 'model', 'financials'] },
  { id: 'bov', label: 'BOV', color: '#D4564E', icon: '📊', defaultMinutes: 90, keywords: ['bov', 'valuation', 'apprais'] },
  { id: 'research', label: 'Research', color: '#6B9FC4', icon: '🔍', defaultMinutes: 30, keywords: ['research', 'comp', 'str', 'costar', 'reonomy'] },
  { id: 'follow_up', label: 'Follow-Up', color: '#4ECDC4', icon: '🔄', defaultMinutes: 10, keywords: ['follow up', 'check in', 'touch base', 'circle back'] },
  { id: 'canvas', label: 'Canvassing', color: '#5A9E68', icon: '🎯', defaultMinutes: 45, keywords: ['canvas', 'prospect', 'cold call', 'outreach'] },
  { id: 'meeting', label: 'Meeting', color: '#9B6B9E', icon: '🤝', defaultMinutes: 60, keywords: ['meet', 'lunch', 'zoom', 'tour', 'site visit'] },
  { id: 'document', label: 'Document', color: '#C17F4E', icon: '📄', defaultMinutes: 30, keywords: ['draft', 'nda', 'loi', 'om', 'agreement', 'contract'] },
  { id: 'admin', label: 'Admin', color: '#5A6170', icon: '⚙️', defaultMinutes: 15, keywords: [] },
] as const

export type TaskCategory = (typeof TASK_CATEGORIES)[number]['id']

export function detectCategory(text: string): (typeof TASK_CATEGORIES)[number] {
  const lower = text.toLowerCase()
  for (const cat of TASK_CATEGORIES) {
    for (const kw of cat.keywords) {
      if (lower.includes(kw)) return cat
    }
  }
  return TASK_CATEGORIES[TASK_CATEGORIES.length - 1] // default: admin
}

export function getCategoryById(id: string) {
  return TASK_CATEGORIES.find((c) => c.id === id) || TASK_CATEGORIES[TASK_CATEGORIES.length - 1]
}

// ─── Pipeline Stages ───
export const DEFAULT_PIPELINE_STAGES = [
  { name: 'Prospect', order: 1, color: '#5a6170' },
  { name: 'Contacted', order: 2, color: '#7B8AB8' },
  { name: 'BOV Submitted', order: 3, color: '#C17F4E' },
  { name: 'Exclusive Listing', order: 4, color: '#6B9FC4' },
  { name: 'Marketing / OM', order: 5, color: '#8F84B8' },
  { name: 'Offers Received', order: 6, color: '#E8A838' },
  { name: 'LOI Submitted', order: 7, color: '#B8860B' },
  { name: 'Contract Out', order: 8, color: '#C45650' },
  { name: 'Due Diligence', order: 9, color: '#4E8B7F' },
  { name: 'Closing', order: 10, color: '#5A9E68' },
  { name: 'Closed / Won', order: 11, color: '#5A9E68' },
] as const

// ─── Canvas Outcomes ───
export const CANVAS_OUTCOMES = [
  { id: 'credentials', label: 'Send Credentials', icon: '🏆', color: '#5A9E68', description: '→ email template, 14d follow-up' },
  { id: 'send_bov', label: 'Send BOV', icon: '📊', color: '#C17F4E', description: '→ valuation tab, 7d follow-up' },
  { id: 'meeting_set', label: 'Meeting Set', icon: '🤝', color: '#8F84B8', description: '→ calendar event + prep task' },
  { id: 'listing_proposal', label: 'Send Listing Proposal', icon: '📋', color: '#6B9FC4', description: '→ doc generator, 3d follow-up' },
  { id: 'not_now', label: 'Not Now — Timing', icon: '⏳', color: '#E8A838', description: '→ 6mo dormant queue' },
  { id: 'never', label: 'Not Interested', icon: '🚫', color: '#C45650', description: '→ archived' },
  { id: 'bad_info', label: 'Bad Contact Info', icon: '❓', color: '#7A8B9E', description: '→ research task' },
  { id: 'no_answer', label: 'No Answer / VM', icon: '📵', color: '#5a6170', description: '→ 3d/1w/2w escalate' },
  { id: 'callback', label: 'Call Back Requested', icon: '📞', color: '#4A90D9', description: '→ fixed time task' },
] as const

// ─── Expense Categories ───
export const EXPENSE_CATEGORIES = [
  { id: 'marketing', label: 'Marketing', icon: '📣' },
  { id: 'travel', label: 'Travel', icon: '✈️' },
  { id: 'subscriptions', label: 'Subscriptions/Tech', icon: '💻' },
  { id: 'dues', label: 'Dues & Memberships', icon: '🏢' },
  { id: 'entertainment', label: 'Entertainment/Client', icon: '🍽️' },
  { id: 'office', label: 'Office', icon: '🖨️' },
  { id: 'insurance', label: 'Insurance', icon: '🛡️' },
  { id: 'legal_accounting', label: 'Legal/Accounting', icon: '⚖️' },
  { id: 'other', label: 'Other', icon: '📦' },
] as const

// ─── Month helpers ───
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

export function getMonthIndex(date: string | Date): number {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.getMonth()
}

// ─── Date formatting ───
export function formatRelativeDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ─── cn utility (clsx + tailwind-merge) ───
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
