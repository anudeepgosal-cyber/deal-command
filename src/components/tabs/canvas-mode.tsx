'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  FileText,
  Users,
  ClipboardList,
  Send,
} from 'lucide-react'
import { CANVAS_OUTCOMES } from '@/lib/utils'

interface CanvassCall {
  id: string
  property_id: string | null
  contact_id: string | null
  thesis_id: string
  status: string
  outcome: string | null
  notes: string | null
  action_items: string | null
  last_contact_date: string | null
  next_followup_date: string | null
  // Joined
  property_name?: string
  property_addr?: string
  property_keys?: number
  property_city?: string
  property_state?: string
  contact_first?: string
  contact_last?: string
  contact_phone?: string
  contact_email?: string
  contact_company?: string
}

type SubTab = 'property' | 'calllog' | 'deliverables' | 'match'

export function CanvasModeTab() {
  const [calls, setCalls] = useState<CanvassCall[]>([])
  const [idx, setIdx] = useState(0)
  const [sub, setSub] = useState<SubTab>('property')
  const [notes, setNotes] = useState('')
  const [action, setAction] = useState('')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadCalls()
  }, [])

  async function loadCalls() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('canvass_calls')
      .select(`
        *,
        properties (name, address, keys, city, state),
        contacts (first_name, last_name, phone, email, company)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })

    if (data && data.length > 0) {
      const mapped = data.map((x: any) => ({
        ...x,
        property_name: x.properties?.name,
        property_addr: x.properties?.address,
        property_keys: x.properties?.keys,
        property_city: x.properties?.city,
        property_state: x.properties?.state,
        contact_first: x.contacts?.first_name,
        contact_last: x.contacts?.last_name,
        contact_phone: x.contacts?.phone,
        contact_email: x.contacts?.email,
        contact_company: x.contacts?.company,
      }))
      setCalls(mapped)
      setNotes(mapped[0].notes || '')
      setAction(mapped[0].action_items || '')
    }
    setLoading(false)
  }

  function navigate(dir: number) {
    saveCurrentNotes()
    const newIdx = Math.max(0, Math.min(calls.length - 1, idx + dir))
    setIdx(newIdx)
    setNotes(calls[newIdx]?.notes || '')
    setAction(calls[newIdx]?.action_items || '')
  }

  async function saveCurrentNotes() {
    const cp = calls[idx]
    if (!cp) return
    if (notes !== (cp.notes || '') || action !== (cp.action_items || '')) {
      await supabase
        .from('canvass_calls')
        .update({ notes, action_items: action })
        .eq('id', cp.id)
      setCalls((prev) =>
        prev.map((c, i) =>
          i === idx ? { ...c, notes, action_items: action } : c,
        ),
      )
    }
  }

  async function setOutcome(outcomeId: string) {
    const cp = calls[idx]
    if (!cp) return
    await supabase
      .from('canvass_calls')
      .update({ outcome: outcomeId, last_contact_date: new Date().toISOString() })
      .eq('id', cp.id)
    setCalls((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, outcome: outcomeId } : c)),
    )
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-2xs text-text-invisible">
        Loading canvas...
      </div>
    )
  }

  if (calls.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="max-w-sm rounded-lg border border-border bg-bg-secondary p-8 text-center">
          <div className="mb-2 text-2xl opacity-20">📞</div>
          <div className="text-sm font-semibold text-text-dim">
            No Canvas Properties
          </div>
          <div className="mt-1 text-2xs text-text-ghost">
            Add properties to a Canvass List first, then cycle through
            them here.
          </div>
        </div>
      </div>
    )
  }

  const cp = calls[idx]
  const contactName = [cp.contact_first, cp.contact_last]
    .filter(Boolean)
    .join(' ')
  const curOutcome = CANVAS_OUTCOMES.find((o) => o.id === cp.outcome)

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Sub-tab sidebar */}
      <div className="flex w-10 flex-col items-center border-r border-border bg-bg-sidebar pt-2 gap-1">
        {(
          [
            { id: 'property' as SubTab, icon: Phone, label: 'Property' },
            { id: 'calllog' as SubTab, icon: ClipboardList, label: 'Log' },
            { id: 'deliverables' as SubTab, icon: FileText, label: 'Docs' },
            { id: 'match' as SubTab, icon: Users, label: 'Match' },
          ] as const
        ).map((s) => (
          <button
            key={s.id}
            onClick={() => setSub(s.id)}
            title={s.label}
            className={`flex h-7 w-7 items-center justify-center rounded transition ${
              sub === s.id
                ? 'border border-border-light bg-bg-tertiary text-copper'
                : 'border border-transparent text-text-invisible hover:text-text-ghost'
            }`}
          >
            <s.icon size={13} />
          </button>
        ))}

        <div className="flex-1" />

        {/* Navigation */}
        <button
          onClick={() => navigate(-1)}
          disabled={idx === 0}
          className="flex h-5 w-6 items-center justify-center rounded border border-border text-text-ghost transition hover:text-text-dim disabled:opacity-20"
        >
          <ChevronLeft size={11} />
        </button>
        <span className="font-mono text-3xs text-text-invisible">
          {idx + 1}/{calls.length}
        </span>
        <button
          onClick={() => navigate(1)}
          disabled={idx >= calls.length - 1}
          className="mb-2 flex h-5 w-6 items-center justify-center rounded bg-copper text-white transition hover:opacity-90 disabled:opacity-30"
        >
          <ChevronRight size={11} />
        </button>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto p-4">
        <div className="mx-auto max-w-xl">
          {sub === 'property' && (
            <>
              {/* Header */}
              <div className="mb-3">
                <h2 className="flex items-center gap-2 text-base font-bold">
                  {cp.property_name || 'Unnamed Property'}
                  {curOutcome && (
                    <span
                      className="rounded px-1.5 py-0.5 text-3xs font-medium"
                      style={{
                        color: curOutcome.color,
                        background: `${curOutcome.color}12`,
                      }}
                    >
                      {curOutcome.icon} {curOutcome.label}
                    </span>
                  )}
                </h2>
                <div className="text-2xs text-text-ghost">
                  {[cp.property_addr, cp.property_city, cp.property_state]
                    .filter(Boolean)
                    .join(', ')}{' '}
                  · {cp.property_keys || '?'}k · {contactName || 'No contact'}
                  {cp.contact_company && ` · ${cp.contact_company}`}
                </div>
              </div>

              {/* Contact buttons */}
              <div className="mb-3 flex gap-2">
                {cp.contact_phone && (
                  <a
                    href={`tel:${cp.contact_phone.replace(/[^\d+]/g, '')}`}
                    className="flex flex-1 items-center justify-center gap-2 rounded-md border border-blue/20 bg-blue/10 py-2 font-mono text-2xs font-semibold text-blue transition hover:bg-blue/15"
                  >
                    <Phone size={12} />
                    {cp.contact_phone}
                  </a>
                )}
                {cp.contact_email && (
                  <a
                    href={`mailto:${cp.contact_email}`}
                    className="flex items-center gap-1 rounded-md border border-navy/20 bg-navy/10 px-3 py-2 text-2xs text-navy transition hover:bg-navy/15"
                  >
                    <Mail size={12} /> Email
                  </a>
                )}
              </div>

              {/* Outcomes */}
              <div className="mb-3 rounded-md border border-border bg-bg-secondary p-3">
                <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
                  Outcome
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {CANVAS_OUTCOMES.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => setOutcome(o.id)}
                      className="rounded border px-2 py-1.5 text-left transition"
                      style={{
                        background:
                          cp.outcome === o.id
                            ? `${o.color}12`
                            : 'transparent',
                        borderColor:
                          cp.outcome === o.id
                            ? `${o.color}30`
                            : '#1a1f2a',
                      }}
                    >
                      <div
                        className="text-2xs"
                        style={{
                          color:
                            cp.outcome === o.id ? o.color : '#3a4050',
                          fontWeight: cp.outcome === o.id ? 600 : 400,
                        }}
                      >
                        {o.icon} {o.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="mb-2 rounded-md border border-border bg-bg-secondary p-3">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  onBlur={saveCurrentNotes}
                  placeholder="Notes from the call..."
                  className="w-full resize-y rounded border border-border bg-bg-primary p-2 text-2xs leading-relaxed text-text-secondary outline-none transition focus:border-copper"
                  style={{ minHeight: 60 }}
                />
              </div>

              {/* Action */}
              <input
                value={action}
                onChange={(e) => setAction(e.target.value)}
                onBlur={saveCurrentNotes}
                placeholder="Next action..."
                className="w-full rounded-md border border-border bg-bg-secondary px-3 py-2 text-2xs text-text-secondary outline-none transition focus:border-copper"
              />
            </>
          )}

          {sub === 'calllog' && (
            <div>
              <div className="mb-3 text-2xs font-semibold text-text-dim">
                Call Log — {cp.property_name}
              </div>
              {cp.notes ? (
                <div className="rounded-md border border-border bg-bg-secondary p-3 text-2xs leading-relaxed text-text-ghost">
                  {cp.notes}
                </div>
              ) : (
                <div className="text-2xs text-text-invisible">
                  No call notes recorded yet.
                </div>
              )}
            </div>
          )}

          {sub === 'deliverables' && (
            <div>
              <div className="mb-3 text-2xs font-semibold text-text-dim">
                Deliverables
              </div>
              {[
                { label: 'Credentials', icon: '🏆', action: 'Send' },
                { label: 'BOV', icon: '📊', action: 'Generate' },
                { label: 'Pitch Deck', icon: '🎯', action: 'Send' },
                { label: 'Offering Memorandum', icon: '📑', action: 'Generate' },
                { label: 'NDA', icon: '🔒', action: 'Send' },
                { label: 'Fee Agreement', icon: '📝', action: 'Generate' },
              ].map((d, i) => (
                <div
                  key={i}
                  className="mb-1 flex items-center gap-3 rounded-md border border-border bg-bg-secondary px-3 py-2"
                >
                  <span className="text-2xs">{d.icon}</span>
                  <span className="flex-1 text-2xs text-text-secondary">
                    {d.label}
                  </span>
                  <button
                    className={`rounded px-2 py-0.5 text-3xs font-semibold transition ${
                      d.action === 'Send'
                        ? 'border border-success/20 bg-success/10 text-success hover:bg-success/15'
                        : 'border border-copper/20 bg-copper/10 text-copper hover:bg-copper/15'
                    }`}
                  >
                    {d.action}
                  </button>
                </div>
              ))}
            </div>
          )}

          {sub === 'match' && (
            <div>
              <div className="mb-3 text-2xs font-semibold text-text-dim">
                Buyer Match
              </div>
              <div className="rounded-md border border-border bg-bg-secondary p-3" style={{ borderLeftColor: '#5A9E68', borderLeftWidth: 3 }}>
                <div className="text-2xs font-semibold text-text-secondary">
                  Alterra Equities
                </div>
                <div className="mt-0.5 text-3xs text-text-ghost">
                  Value-add thesis. {cp.property_keys}k fits target range.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
