'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Mail, Send, Inbox, Star, Archive, Paperclip, Reply, ChevronRight, Search, Plus } from 'lucide-react'

interface EmailThread {
  id: string
  subject: string
  from: string
  fromEmail: string
  preview: string
  date: string
  read: boolean
  starred: boolean
  dealId?: string
  hasAttachment: boolean
  messages: Array<{
    from: string
    body: string
    date: string
    outbound: boolean
  }>
}

const SAMPLE_EMAILS: EmailThread[] = [
  {
    id: 'e1', subject: 'Re: Rego Park OM — Final Revisions', from: 'Jared Klein', fromEmail: 'jklein@besenadvisory.com',
    preview: 'Attached the updated OM with revised TTM financials. Let me know if cap rate sensitivity...',
    date: '10:42 AM', read: false, starred: true, dealId: '1', hasAttachment: true,
    messages: [
      { from: 'Jared Klein', body: 'Attached the updated OM with revised TTM financials. Let me know if cap rate sensitivity table looks right — I used 7.5-9.5% range per your direction.\n\nAlso added the new aerial photo on page 3.', date: '10:42 AM', outbound: false },
      { from: 'Anudeep Gosal', body: 'Jared — please update the OM with trailing 12 actuals and widen the cap rate sensitivity to 7-10%. Also swap the cover photo for the new aerial.', date: 'Yesterday 4:15 PM', outbound: true },
    ],
  },
  {
    id: 'e2', subject: 'Hampton Inn Rochester — Refinance Update', from: 'Michael Torres', fromEmail: 'mtorres@arbor.com',
    preview: 'We can offer 65% LTV on the trailing-12 at 6.75% fixed for 10 years...',
    date: '9:28 AM', read: false, starred: false, hasAttachment: false,
    messages: [
      { from: 'Michael Torres', body: 'Anudeep,\n\nWe can offer 65% LTV on the trailing-12 at 6.75% fixed for 10 years. DSCR at 1.35x. Need PFS and 2 years tax returns to issue term sheet.\n\nLet me know if the borrower wants to proceed.', date: '9:28 AM', outbound: false },
    ],
  },
  {
    id: 'e3', subject: 'NDA Signed — Paramount Hotel', from: 'Sarah Chen', fromEmail: 'schen@pacificcap.com',
    preview: 'Signed NDA attached. Please send the OM and proforma at your earliest...',
    date: 'Yesterday', read: true, starred: true, hasAttachment: true,
    messages: [
      { from: 'Sarah Chen', body: 'Anudeep,\n\nSigned NDA attached. Please send the OM and proforma at your earliest convenience. Our IC meets next Thursday — hoping to review before then.\n\nBest,\nSarah', date: 'Yesterday 3:22 PM', outbound: false },
    ],
  },
  {
    id: 'e4', subject: 'Q1 Hotel Market Update — NYC', from: 'Anudeep Gosal', fromEmail: 'agosal@besenadvisory.com',
    preview: 'NYC hotel RevPAR up 4.2% YoY in Q1, led by Manhattan luxury segment...',
    date: 'Mon', read: true, starred: false, hasAttachment: true,
    messages: [
      { from: 'Anudeep Gosal', body: 'Dear Colleagues,\n\nPlease find attached our Q1 2026 NYC Hotel Market Update. Key highlights:\n\n• RevPAR up 4.2% YoY, led by Manhattan luxury (+7.1%)\n• New supply down 12% vs prior year — pipeline thinning\n• Transaction volume up 18% — institutional capital returning\n• Cap rates compressing 25-50bps in select-service\n\nFull report attached. Happy to discuss any questions.\n\nBest regards,\nAnudeep Gosal', date: 'Mon 8:15 AM', outbound: true },
    ],
  },
  {
    id: 'e5', subject: 'Bellerose Hotel — Closing Checklist', from: 'David Park', fromEmail: 'dpark@rosenberg-estis.com',
    preview: 'Updated closing checklist attached. We need the following by Friday...',
    date: 'Fri', read: true, starred: false, hasAttachment: true,
    messages: [
      { from: 'David Park', body: 'Anudeep,\n\nUpdated closing checklist attached. We need the following by Friday:\n\n1. Final settlement statement (signed)\n2. Commission invoice\n3. W-9\n4. Wire instructions\n\nClosing is confirmed for Tuesday the 18th at 2:00 PM.', date: 'Fri 2:45 PM', outbound: false },
    ],
  },
]

export function EmailTab() {
  const { deals } = useAppStore()
  const [emails] = useState(SAMPLE_EMAILS)
  const [selected, setSelected] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'unread' | 'starred'>('all')
  const [composeOpen, setComposeOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const filtered = emails.filter(e => {
    if (filter === 'unread' && e.read) return false
    if (filter === 'starred' && !e.starred) return false
    if (searchQuery && !e.subject.toLowerCase().includes(searchQuery.toLowerCase()) && !e.from.toLowerCase().includes(searchQuery.toLowerCase())) return false
    return true
  })

  const thread = emails.find(e => e.id === selected)

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Email list */}
      <div className="flex w-80 flex-col border-r border-border bg-bg-sidebar">
        {/* Toolbar */}
        <div className="border-b border-border p-2">
          <div className="mb-2 flex items-center gap-1">
            <div className="relative flex-1">
              <Search size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-text-invisible" />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search emails..."
                className="w-full rounded border border-border bg-bg-primary py-1.5 pl-7 pr-2 text-2xs text-text-dim outline-none focus:border-copper"
              />
            </div>
            <button
              onClick={() => setComposeOpen(true)}
              className="flex items-center gap-1 rounded bg-copper px-2 py-1.5 text-2xs font-semibold text-white transition hover:opacity-90"
            >
              <Plus size={10} />
            </button>
          </div>
          <div className="flex gap-1">
            {(['all', 'unread', 'starred'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded px-2 py-0.5 text-3xs capitalize transition ${
                  filter === f
                    ? 'bg-copper/15 font-semibold text-copper'
                    : 'text-text-ghost hover:text-text-dim'
                }`}
              >
                {f === 'all' ? `All (${emails.length})` : f === 'unread' ? `Unread (${emails.filter(e => !e.read).length})` : `Starred (${emails.filter(e => e.starred).length})`}
              </button>
            ))}
          </div>
        </div>

        {/* Email list */}
        <div className="flex-1 overflow-auto">
          {filtered.map(e => (
            <button
              key={e.id}
              onClick={() => setSelected(e.id)}
              className={`flex w-full gap-2 border-b border-border/30 px-3 py-2.5 text-left transition ${
                selected === e.id ? 'bg-bg-tertiary' : 'hover:bg-bg-tertiary/50'
              } ${!e.read ? 'bg-bg-secondary' : ''}`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className={`text-2xs ${!e.read ? 'font-semibold text-text-primary' : 'text-text-secondary'}`}>
                    {e.from}
                  </span>
                  <span className="flex-shrink-0 text-3xs text-text-invisible">{e.date}</span>
                </div>
                <div className={`truncate text-2xs ${!e.read ? 'font-medium text-text-secondary' : 'text-text-ghost'}`}>
                  {e.subject}
                </div>
                <div className="mt-0.5 flex items-center gap-1 truncate text-3xs text-text-invisible">
                  {e.starred && <Star size={8} className="flex-shrink-0 fill-warning text-warning" />}
                  {e.hasAttachment && <Paperclip size={8} className="flex-shrink-0" />}
                  <span className="truncate">{e.preview}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Email content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {!thread ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <Inbox size={24} className="mx-auto mb-2 text-text-invisible opacity-20" />
              <div className="text-2xs text-text-invisible">Select an email to read</div>
            </div>
          </div>
        ) : (
          <>
            {/* Thread header */}
            <div className="border-b border-border bg-bg-secondary px-4 py-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-text-secondary">{thread.subject}</h2>
                <div className="flex gap-1">
                  <button className="rounded border border-border p-1 text-text-ghost transition hover:text-text-dim">
                    <Archive size={12} />
                  </button>
                  <button className="rounded border border-border p-1 text-text-ghost transition hover:text-warning">
                    <Star size={12} className={thread.starred ? 'fill-warning text-warning' : ''} />
                  </button>
                </div>
              </div>
              {thread.dealId && (
                <div className="mt-1 flex items-center gap-1">
                  <span className="rounded bg-copper/10 px-1.5 py-0.5 text-3xs text-copper">
                    🔗 {deals.find(d => d.id === thread.dealId)?.name || 'Linked Deal'}
                  </span>
                </div>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-auto p-4">
              {thread.messages.map((msg, i) => (
                <div
                  key={i}
                  className={`mb-3 rounded-md border p-3 ${
                    msg.outbound
                      ? 'ml-8 border-copper/20 bg-copper/5'
                      : 'mr-8 border-border bg-bg-secondary'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-2xs font-semibold text-text-secondary">{msg.from}</span>
                    <span className="text-3xs text-text-invisible">{msg.date}</span>
                  </div>
                  <div className="whitespace-pre-wrap text-2xs leading-relaxed text-text-ghost">
                    {msg.body}
                  </div>
                </div>
              ))}
            </div>

            {/* Reply bar */}
            <div className="border-t border-border bg-bg-secondary p-3">
              <div className="flex items-center gap-2">
                <input
                  placeholder={`Reply to ${thread.from}...`}
                  className="flex-1 rounded border border-border bg-bg-primary px-3 py-2 text-2xs text-text-dim outline-none focus:border-copper"
                />
                <button className="rounded border border-border px-2 py-2 text-text-ghost transition hover:text-text-dim">
                  <Paperclip size={12} />
                </button>
                <button className="flex items-center gap-1 rounded bg-copper px-3 py-2 text-2xs font-semibold text-white transition hover:opacity-90">
                  <Send size={11} /> Send
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
