'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Phone, Mail, MapPin, ChevronDown, ChevronRight, Plus } from 'lucide-react'

interface CanvassThesis {
  id: string
  name: string
  description: string | null
  target_brand: string | null
  target_market: string | null
  status: string
}

interface CanvassProperty {
  id: string
  property_id: string | null
  contact_id: string | null
  thesis_id: string
  status: string
  outcome: string | null
  notes: string | null
  last_contact_date: string | null
  next_followup_date: string | null
  // Joined
  property_name?: string
  property_addr?: string
  property_keys?: number
  contact_name?: string
  contact_phone?: string
  contact_email?: string
}

const STATUS_COLORS: Record<string, string> = {
  not_started: '#5a6170',
  in_progress: '#C17F4E',
  contacted: '#4A90D9',
  proposal_sent: '#8F84B8',
  meeting_set: '#6B9FC4',
  won: '#5A9E68',
  lost: '#C45650',
  dormant: '#E8A838',
}

const OUTCOME_LABELS: Record<string, { label: string; icon: string; color: string }> = {
  credentials: { label: 'Credentials', icon: '🏆', color: '#5A9E68' },
  send_bov: { label: 'BOV', icon: '📊', color: '#C17F4E' },
  meeting_set: { label: 'Meeting', icon: '🤝', color: '#8F84B8' },
  listing_proposal: { label: 'Proposal', icon: '📋', color: '#6B9FC4' },
  not_now: { label: 'Not Now', icon: '⏳', color: '#E8A838' },
  never: { label: 'Never', icon: '🚫', color: '#C45650' },
  no_answer: { label: 'No Answer', icon: '📵', color: '#5a6170' },
  callback: { label: 'Callback', icon: '📞', color: '#4A90D9' },
  bad_info: { label: 'Bad Info', icon: '❓', color: '#7A8B9E' },
}

export function CanvassListsTab() {
  const [theses, setTheses] = useState<CanvassThesis[]>([])
  const [calls, setCalls] = useState<CanvassProperty[]>([])
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data: t } = await supabase
      .from('canvass_theses')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (t) setTheses(t)

    const { data: c } = await supabase
      .from('canvass_calls')
      .select(`
        *,
        properties (name, address, keys),
        contacts (first_name, last_name, phone, email)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (c) {
      setCalls(
        c.map((x: any) => ({
          ...x,
          property_name: x.properties?.name,
          property_addr: x.properties?.address,
          property_keys: x.properties?.keys,
          contact_name: x.contacts
            ? `${x.contacts.first_name} ${x.contacts.last_name}`
            : null,
          contact_phone: x.contacts?.phone,
          contact_email: x.contacts?.email,
        })),
      )
    }

    // Auto-expand first thesis
    if (t && t.length > 0) {
      setExpanded({ [t[0].id]: true })
    }

    setLoading(false)
  }

  function toggleThesis(id: string) {
    setExpanded((p) => ({ ...p, [id]: !p[id] }))
  }

  const thesisCalls = (thesisId: string) =>
    calls.filter((c) => c.thesis_id === thesisId)

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-2xs text-text-invisible">
        Loading canvass lists...
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-auto p-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-2xs text-text-ghost">
            {theses.length} {theses.length === 1 ? 'thesis' : 'theses'} ·{' '}
            {calls.length} properties tracked
          </div>
        </div>
        <button className="flex items-center gap-1 rounded border border-copper/20 bg-copper/10 px-2 py-1 text-3xs font-semibold text-copper transition hover:bg-copper/20">
          <Plus size={10} /> New Thesis
        </button>
      </div>

      {theses.length === 0 ? (
        <div className="mx-auto max-w-md rounded-lg border border-border bg-bg-secondary p-8 text-center">
          <div className="mb-2 text-2xl opacity-20">🎯</div>
          <div className="text-sm font-semibold text-text-dim">
            No Canvass Theses
          </div>
          <div className="mt-1 text-2xs text-text-ghost">
            Create a thesis (e.g. "Delta Hotels Northeast") to start
            tracking properties and outreach.
          </div>
        </div>
      ) : (
        theses.map((thesis) => {
          const tCalls = thesisCalls(thesis.id)
          const isOpen = expanded[thesis.id]
          const contacted = tCalls.filter(
            (c) => c.outcome && c.outcome !== 'no_answer',
          ).length
          const total = tCalls.length

          return (
            <div
              key={thesis.id}
              className="mb-3 rounded-md border border-border bg-bg-secondary"
            >
              {/* Thesis header */}
              <button
                onClick={() => toggleThesis(thesis.id)}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
              >
                {isOpen ? (
                  <ChevronDown size={12} className="text-text-ghost" />
                ) : (
                  <ChevronRight size={12} className="text-text-ghost" />
                )}
                <div className="flex-1">
                  <div className="text-2xs font-semibold text-text-primary">
                    {thesis.name}
                  </div>
                  {thesis.description && (
                    <div className="text-3xs text-text-ghost">
                      {thesis.description}
                    </div>
                  )}
                </div>
                {thesis.target_brand && (
                  <span className="rounded bg-copper/10 px-1.5 py-0.5 text-3xs text-copper">
                    {thesis.target_brand}
                  </span>
                )}
                <div className="text-right">
                  <div className="font-mono text-2xs text-text-dim">
                    {contacted}/{total}
                  </div>
                  <div className="text-3xs text-text-invisible">contacted</div>
                </div>
                {/* Progress bar */}
                <div className="w-16 overflow-hidden rounded-full bg-bg-primary" style={{ height: 3 }}>
                  <div
                    className="h-full rounded-full bg-copper"
                    style={{
                      width: total > 0 ? `${(contacted / total) * 100}%` : '0%',
                    }}
                  />
                </div>
              </button>

              {/* Property table */}
              {isOpen && (
                <div className="border-t border-border">
                  {tCalls.length === 0 ? (
                    <div className="px-4 py-6 text-center text-2xs text-text-invisible">
                      No properties added yet
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-border/50 bg-bg-primary">
                            {['Property', 'Keys', 'Contact', 'Outcome', 'Notes', 'Follow-Up'].map(
                              (h) => (
                                <th
                                  key={h}
                                  className="px-3 py-1.5 text-left text-[7px] font-semibold uppercase tracking-wider text-text-invisible"
                                >
                                  {h}
                                </th>
                              ),
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {tCalls.map((call) => {
                            const outcome = call.outcome
                              ? OUTCOME_LABELS[call.outcome]
                              : null
                            return (
                              <tr
                                key={call.id}
                                className="border-b border-border/30 transition hover:bg-bg-tertiary"
                              >
                                <td className="px-3 py-2">
                                  <div className="text-2xs font-medium text-text-secondary">
                                    {call.property_name || '—'}
                                  </div>
                                  {call.property_addr && (
                                    <div className="flex items-center gap-1 text-3xs text-text-invisible">
                                      <MapPin size={8} />
                                      {call.property_addr}
                                    </div>
                                  )}
                                </td>
                                <td className="px-3 py-2 font-mono text-2xs text-text-ghost">
                                  {call.property_keys || '—'}
                                </td>
                                <td className="px-3 py-2">
                                  {call.contact_name ? (
                                    <div>
                                      <div className="text-2xs text-text-dim">
                                        {call.contact_name}
                                      </div>
                                      <div className="flex items-center gap-2">
                                        {call.contact_phone && (
                                          <a
                                            href={`tel:${call.contact_phone}`}
                                            className="flex items-center gap-0.5 text-3xs text-blue transition hover:opacity-80"
                                          >
                                            <Phone size={8} />
                                            {call.contact_phone}
                                          </a>
                                        )}
                                      </div>
                                    </div>
                                  ) : (
                                    <span className="text-2xs text-text-invisible">
                                      —
                                    </span>
                                  )}
                                </td>
                                <td className="px-3 py-2">
                                  {outcome ? (
                                    <span
                                      className="rounded px-1.5 py-0.5 text-3xs font-medium"
                                      style={{
                                        color: outcome.color,
                                        background: `${outcome.color}12`,
                                      }}
                                    >
                                      {outcome.icon} {outcome.label}
                                    </span>
                                  ) : (
                                    <span className="text-3xs text-text-invisible">
                                      Pending
                                    </span>
                                  )}
                                </td>
                                <td className="max-w-[140px] px-3 py-2 text-3xs text-text-ghost">
                                  {call.notes ? (
                                    <span className="line-clamp-2">
                                      {call.notes}
                                    </span>
                                  ) : (
                                    '—'
                                  )}
                                </td>
                                <td className="px-3 py-2 font-mono text-3xs text-text-invisible">
                                  {call.next_followup_date
                                    ? formatDate(call.next_followup_date)
                                    : '—'}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })
      )}
    </div>
  )
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}
