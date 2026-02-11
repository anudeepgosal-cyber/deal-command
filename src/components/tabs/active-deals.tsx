'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { formatDollars } from '@/lib/utils'
import { Phone, Mail, FolderOpen } from 'lucide-react'

type DealFilter = 'all' | 'listing' | 'offmarket' | 'buyer_rep'

export function ActiveDealsTab() {
  const { deals } = useAppStore()
  const [filter, setFilter] = useState<DealFilter>('all')

  const active = deals.filter((d) => d.status !== 'closed')
  const shown =
    filter === 'all'
      ? active
      : active.filter((d) => d.deal_type === filter)

  return (
    <div className="flex flex-1 flex-col overflow-auto p-4">
      {/* Filter bar */}
      <div className="mb-4 flex items-center gap-2">
        {(
          [
            { id: 'all' as DealFilter, label: 'All' },
            { id: 'listing' as DealFilter, label: 'Listings' },
            { id: 'offmarket' as DealFilter, label: 'Off-Market' },
            { id: 'buyer_rep' as DealFilter, label: 'Buyer Rep' },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded px-2.5 py-1 text-2xs transition ${
              filter === f.id
                ? 'border border-copper/30 bg-copper/15 font-semibold text-copper'
                : 'border border-border text-text-ghost hover:text-text-dim'
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto font-mono text-2xs text-text-invisible">
          {shown.length}
        </span>
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mb-2 text-2xl opacity-10">🏨</div>
            <div className="text-2xs text-text-invisible">
              No active deals
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((deal) => (
            <div
              key={deal.id}
              className="overflow-hidden rounded-md border border-border bg-bg-secondary transition hover:border-border-light"
              style={{
                borderTopColor: deal.stage_color || '#5a6170',
                borderTopWidth: 2,
              }}
            >
              {/* Image placeholder */}
              <div
                className="flex h-12 items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, #1a1f2a, #0e1117)`,
                }}
              >
                <span className="text-xl opacity-5">🏨</span>
              </div>

              <div className="p-3">
                {/* Name + stage */}
                <div className="mb-1 flex items-start justify-between gap-2">
                  <div className="text-2xs font-semibold text-text-secondary">
                    {deal.name}
                  </div>
                  <span
                    className="flex-shrink-0 rounded px-1.5 py-0.5 text-3xs font-medium"
                    style={{
                      color: deal.stage_color || '#5a6170',
                      background: `${deal.stage_color || '#5a6170'}15`,
                    }}
                  >
                    {deal.stage_name || '—'}
                  </span>
                </div>

                {/* Property info */}
                {deal.property_name && (
                  <div className="mb-2 text-3xs text-text-ghost">
                    {deal.property_name}
                    {deal.property_keys && ` · ${deal.property_keys}k`}
                  </div>
                )}

                {/* Numbers */}
                <div className="mb-2 flex gap-3">
                  <div>
                    <div className="text-3xs text-text-ghost">Price</div>
                    <div className="font-mono text-2xs text-text-dim">
                      {deal.sale_price
                        ? formatDollars(deal.sale_price / 100)
                        : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-3xs text-text-ghost">GCI</div>
                    <div className="font-mono text-2xs text-copper">
                      {deal.gross_gci
                        ? formatDollars(deal.gross_gci / 100)
                        : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-3xs text-text-ghost">Prob</div>
                    <div className="font-mono text-2xs text-text-dim">
                      {deal.probability}%
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-1">
                  <button className="flex flex-1 items-center justify-center gap-1 rounded border border-blue/20 bg-blue/8 py-1 text-3xs text-blue transition hover:bg-blue/15">
                    <Phone size={9} />
                  </button>
                  <button className="flex flex-1 items-center justify-center gap-1 rounded border border-navy/20 bg-navy/8 py-1 text-3xs text-navy transition hover:bg-navy/15">
                    <Mail size={9} />
                  </button>
                  <button className="flex flex-1 items-center justify-center gap-1 rounded border border-copper/20 bg-copper/8 py-1 text-3xs text-copper transition hover:bg-copper/15">
                    <FolderOpen size={9} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
