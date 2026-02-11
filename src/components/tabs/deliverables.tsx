'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Send, FileText, Download, Clock, CheckCircle2, AlertCircle } from 'lucide-react'

const DELIVERABLE_TYPES = [
  { id: 'credentials', label: 'Credentials Package', icon: '🏆', defaultStatus: 'template_ready' },
  { id: 'nda', label: 'NDA / Confidentiality', icon: '🔒', defaultStatus: 'template_ready' },
  { id: 'bov', label: 'Broker Opinion of Value', icon: '📊', defaultStatus: 'not_started' },
  { id: 'listing_proposal', label: 'Listing Proposal', icon: '📋', defaultStatus: 'not_started' },
  { id: 'om', label: 'Offering Memorandum', icon: '📑', defaultStatus: 'not_started' },
  { id: 'proforma', label: 'Proforma / UW Model', icon: '🧮', defaultStatus: 'not_started' },
  { id: 'fee_agreement', label: 'Fee Agreement', icon: '📝', defaultStatus: 'template_ready' },
  { id: 'loi', label: 'Letter of Intent', icon: '✉️', defaultStatus: 'template_ready' },
  { id: 'psa', label: 'Purchase & Sale Agreement', icon: '⚖️', defaultStatus: 'not_started' },
  { id: 'market_survey', label: 'Market Survey / Comps', icon: '📈', defaultStatus: 'not_started' },
  { id: 'due_diligence', label: 'DD Checklist', icon: '✅', defaultStatus: 'template_ready' },
  { id: 'closing_statement', label: 'Closing Statement', icon: '🏁', defaultStatus: 'not_started' },
]

const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  not_started: { label: 'Not Started', color: '#5a6170', icon: Clock },
  template_ready: { label: 'Template Ready', color: '#6B9FC4', icon: FileText },
  in_progress: { label: 'In Progress', color: '#C17F4E', icon: Clock },
  ready_to_send: { label: 'Ready to Send', color: '#E8A838', icon: Send },
  sent: { label: 'Sent', color: '#5A9E68', icon: CheckCircle2 },
  signed: { label: 'Signed/Executed', color: '#5A9E68', icon: CheckCircle2 },
  needs_revision: { label: 'Needs Revision', color: '#C45650', icon: AlertCircle },
}

export function DeliverablesTab() {
  const { deals } = useAppStore()
  const [selectedDeal, setSelectedDeal] = useState<string | null>(null)
  const [deliverables, setDeliverables] = useState<Record<string, Record<string, string>>>({})

  const activeDeals = deals.filter(d => d.status !== 'closed')

  function getStatus(dealId: string, docId: string): string {
    return deliverables[dealId]?.[docId] || DELIVERABLE_TYPES.find(d => d.id === docId)?.defaultStatus || 'not_started'
  }

  function cycleStatus(dealId: string, docId: string) {
    const order = ['not_started', 'template_ready', 'in_progress', 'ready_to_send', 'sent', 'signed']
    const current = getStatus(dealId, docId)
    const idx = order.indexOf(current)
    const next = order[(idx + 1) % order.length]
    setDeliverables(prev => ({
      ...prev,
      [dealId]: { ...prev[dealId], [docId]: next },
    }))
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Deal selector sidebar */}
      <div className="w-52 overflow-auto border-r border-border bg-bg-sidebar p-3">
        <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
          Active Deals
        </div>
        {activeDeals.length === 0 ? (
          <div className="py-4 text-center text-2xs text-text-invisible">No active deals</div>
        ) : (
          activeDeals.map(d => {
            const isSel = selectedDeal === d.id
            const completedCount = DELIVERABLE_TYPES.filter(dt => {
              const st = getStatus(d.id, dt.id)
              return st === 'sent' || st === 'signed'
            }).length
            return (
              <button
                key={d.id}
                onClick={() => setSelectedDeal(isSel ? null : d.id)}
                className={`mb-1 w-full rounded px-2 py-2 text-left transition ${
                  isSel
                    ? 'border border-border-light bg-bg-tertiary'
                    : 'border border-transparent hover:bg-bg-tertiary'
                }`}
              >
                <div className="text-2xs font-medium text-text-secondary">{d.name}</div>
                <div className="flex items-center justify-between">
                  <span className="text-3xs text-text-ghost">{d.stage_name}</span>
                  <span className="font-mono text-3xs text-text-invisible">
                    {completedCount}/{DELIVERABLE_TYPES.length}
                  </span>
                </div>
              </button>
            )
          })
        )}
      </div>

      {/* Deliverable grid */}
      <div className="flex-1 overflow-auto p-4">
        {!selectedDeal ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mb-2 text-2xl opacity-10">📦</div>
              <div className="text-2xs text-text-invisible">Select a deal to manage deliverables</div>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-text-secondary">
                {deals.find(d => d.id === selectedDeal)?.name}
              </h2>
              <div className="text-2xs text-text-ghost">Click status to cycle through workflow</div>
            </div>

            <div className="grid gap-2">
              {DELIVERABLE_TYPES.map(dt => {
                const status = getStatus(selectedDeal, dt.id)
                const st = STATUS_MAP[status]
                const StIcon = st?.icon || Clock

                return (
                  <div
                    key={dt.id}
                    className="flex items-center gap-3 rounded-md border border-border bg-bg-secondary px-3 py-2.5 transition hover:border-border-light"
                  >
                    <span className="text-base">{dt.icon}</span>
                    <div className="flex-1">
                      <div className="text-2xs font-medium text-text-secondary">{dt.label}</div>
                    </div>

                    {/* Status badge — clickable */}
                    <button
                      onClick={() => cycleStatus(selectedDeal, dt.id)}
                      className="flex items-center gap-1 rounded px-2 py-1 text-3xs font-medium transition hover:opacity-80"
                      style={{
                        color: st?.color,
                        background: `${st?.color}12`,
                        border: `1px solid ${st?.color}25`,
                      }}
                    >
                      <StIcon size={10} />
                      {st?.label}
                    </button>

                    {/* Actions */}
                    <div className="flex gap-1">
                      {(status === 'template_ready' || status === 'not_started') && (
                        <button className="rounded border border-copper/20 bg-copper/10 px-2 py-0.5 text-3xs text-copper transition hover:bg-copper/15">
                          Generate
                        </button>
                      )}
                      {status === 'ready_to_send' && (
                        <button className="rounded border border-success/20 bg-success/10 px-2 py-0.5 text-3xs font-semibold text-success transition hover:bg-success/15">
                          Send
                        </button>
                      )}
                      {(status === 'sent' || status === 'signed') && (
                        <button className="rounded border border-border px-2 py-0.5 text-3xs text-text-ghost transition hover:text-text-dim">
                          <Download size={10} />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
