'use client'

import { useState } from 'react'
import { Plus, Target, MapPin, DollarSign, Building } from 'lucide-react'
import { formatDollars } from '@/lib/utils'

interface BuyerCriteria {
  id: string
  buyer: string
  company: string
  minPrice: number
  maxPrice: number
  minKeys: number
  maxKeys: number
  markets: string[]
  brands: string[]
  dealTypes: string[]
  notes: string
  active: boolean
}

const SAMPLE_BUYERS: BuyerCriteria[] = [
  { id: '1', buyer: 'Alterra Equities', company: 'Alterra', minPrice: 5000000, maxPrice: 40000000, minKeys: 50, maxKeys: 300, markets: ['Northeast', 'Mid-Atlantic', 'Southeast'], brands: ['Marriott', 'Hilton', 'IHG', 'Wyndham'], dealTypes: ['Value-Add', 'Distressed', 'Conversion'], notes: 'Targeting $1M-$40M. Equity flip partnership model.', active: true },
  { id: '2', buyer: 'Raj Mehta', company: 'Empire Hospitality', minPrice: 8000000, maxPrice: 25000000, minKeys: 80, maxKeys: 250, markets: ['NYC', 'NJ', 'CT'], brands: ['Marriott', 'Hilton'], dealTypes: ['Stabilized', 'Value-Add'], notes: 'Experienced operator. Can close 60 days.', active: true },
  { id: '3', buyer: 'Chen Family Office', company: 'Pacific Capital', minPrice: 15000000, maxPrice: 80000000, minKeys: 100, maxKeys: 500, markets: ['Gateway Cities', 'Sun Belt'], brands: ['Any Full-Service', 'Luxury'], dealTypes: ['Core', 'Core-Plus'], notes: 'Patient capital. 10+ year hold. Prefer management in place.', active: true },
  { id: '4', buyer: 'Suresh Patel', company: 'Sai Hotels', minPrice: 2000000, maxPrice: 8000000, minKeys: 30, maxKeys: 120, markets: ['Upstate NY', 'PA', 'OH'], dealTypes: ['Owner-Operator', 'Conversion'], brands: ['Choice', 'Wyndham', 'Independent'], notes: 'Family operator. Hands-on. Has done 4 deals with us.', active: true },
  { id: '5', buyer: 'Driftwood Partners', company: 'Driftwood Capital', minPrice: 20000000, maxPrice: 100000000, minKeys: 150, maxKeys: 600, markets: ['National'], brands: ['Marriott', 'Hilton'], dealTypes: ['Value-Add', 'Repositioning'], notes: 'Institutional. Needs full OM + proforma.', active: false },
]

export function AcquisitionsTab() {
  const [buyers, setBuyers] = useState(SAMPLE_BUYERS)
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active')
  const [expanded, setExpanded] = useState<string | null>(null)

  const shown = filter === 'all' ? buyers : buyers.filter(b => filter === 'active' ? b.active : !b.active)

  return (
    <div className="flex-1 overflow-auto p-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          {(['active', 'all', 'inactive'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded px-2.5 py-1 text-2xs capitalize transition ${
                filter === f
                  ? 'border border-copper/30 bg-copper/15 font-semibold text-copper'
                  : 'border border-border text-text-ghost hover:text-text-dim'
              }`}
            >
              {f} ({(f === 'all' ? buyers : buyers.filter(b => f === 'active' ? b.active : !b.active)).length})
            </button>
          ))}
        </div>
        <button className="flex items-center gap-1 rounded border border-copper/20 bg-copper/10 px-2 py-1 text-3xs font-semibold text-copper transition hover:bg-copper/20">
          <Plus size={10} /> Add Buyer
        </button>
      </div>

      {/* Buyer cards */}
      <div className="grid gap-3">
        {shown.map(b => (
          <div
            key={b.id}
            className={`rounded-md border bg-bg-secondary transition ${
              b.active ? 'border-border hover:border-border-light' : 'border-border/50 opacity-50'
            }`}
          >
            {/* Header */}
            <button
              onClick={() => setExpanded(expanded === b.id ? null : b.id)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-copper/10">
                <Target size={14} className="text-copper" />
              </div>
              <div className="flex-1">
                <div className="text-2xs font-semibold text-text-secondary">{b.buyer}</div>
                <div className="text-3xs text-text-ghost">{b.company}</div>
              </div>
              <div className="flex gap-4 text-right">
                <div>
                  <div className="text-3xs text-text-invisible">Price Range</div>
                  <div className="font-mono text-2xs text-text-dim">
                    {formatDollars(b.minPrice)} – {formatDollars(b.maxPrice)}
                  </div>
                </div>
                <div>
                  <div className="text-3xs text-text-invisible">Keys</div>
                  <div className="font-mono text-2xs text-text-dim">
                    {b.minKeys}–{b.maxKeys}
                  </div>
                </div>
                <div>
                  <div className="text-3xs text-text-invisible">Markets</div>
                  <div className="text-2xs text-text-ghost">
                    {b.markets.length} region{b.markets.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>
            </button>

            {/* Expanded detail */}
            {expanded === b.id && (
              <div className="border-t border-border px-4 py-3">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="mb-1 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
                      Target Markets
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {b.markets.map(m => (
                        <span key={m} className="rounded bg-blue/10 px-1.5 py-0.5 text-3xs text-blue">
                          <MapPin size={8} className="mr-0.5 inline" />{m}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
                      Preferred Brands
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {b.brands.map(br => (
                        <span key={br} className="rounded bg-copper/10 px-1.5 py-0.5 text-3xs text-copper">
                          <Building size={8} className="mr-0.5 inline" />{br}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
                      Deal Types
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {b.dealTypes.map(dt => (
                        <span key={dt} className="rounded bg-success/10 px-1.5 py-0.5 text-3xs text-success">
                          {dt}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                {b.notes && (
                  <div className="mt-3 rounded border border-border/50 bg-bg-primary p-2 text-2xs leading-relaxed text-text-ghost">
                    {b.notes}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
