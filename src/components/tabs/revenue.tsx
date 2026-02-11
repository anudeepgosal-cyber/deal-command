'use client'

import { useAppStore } from '@/lib/store'
import { formatDollars, MONTHS } from '@/lib/utils'

export function RevenueTab() {
  const { deals } = useAppStore()

  const closed = deals.filter((d) => d.status === 'closed')
  const active = deals.filter((d) => d.status === 'active')

  const closedGCI = closed.reduce((s, d) => s + (d.gross_gci || 0) / 100, 0)
  const closedNet = closed.reduce((s, d) => s + (d.net_gci || 0) / 100, 0)
  const weightedGCI = active.reduce(
    (s, d) => s + ((d.gross_gci || 0) * d.probability) / 100 / 100,
    0,
  )
  const weightedNet = active.reduce(
    (s, d) => s + ((d.net_gci || 0) * d.probability) / 100 / 100,
    0,
  )
  const totalNet = closedNet + weightedNet

  const taxRate = 42
  const afterTax = totalNet * (1 - taxRate / 100)
  const monthlyBurn = 12000
  const runway = afterTax > 0 ? Math.round(afterTax / monthlyBurn) : 0

  const kpis = [
    { label: 'Closed GCI', value: formatDollars(closedGCI), color: '#5A9E68' },
    { label: 'My Net', value: formatDollars(closedNet), color: '#5A9E68' },
    { label: 'Weighted', value: formatDollars(weightedGCI), color: '#C17F4E' },
    { label: 'Proj Net', value: formatDollars(totalNet), color: '#6B9FC4' },
    { label: 'After Tax', value: formatDollars(afterTax), color: '#8F84B8' },
  ]

  const waterfall = [
    { label: 'Gross (Closed)', value: formatDollars(closedGCI), color: '#6b7280', bold: false },
    { label: 'Gross (Weighted)', value: formatDollars(weightedGCI), color: '#C17F4E', bold: false },
    { label: 'Total Gross', value: formatDollars(closedGCI + weightedGCI), color: '#e2e4e9', bold: true },
    { label: 'House ~40%', value: `-${formatDollars((closedGCI + weightedGCI) * 0.4)}`, color: '#C45650', bold: false },
    { label: 'Net to Me', value: formatDollars(totalNet), color: '#5A9E68', bold: true },
    { label: `Tax ~${taxRate}%`, value: `-${formatDollars(totalNet * taxRate / 100)}`, color: '#C45650', bold: false },
    { label: 'After Tax', value: formatDollars(afterTax), color: '#6B9FC4', bold: true },
    { label: 'Monthly Burn', value: formatDollars(monthlyBurn), color: '#E8A838', bold: false },
    { label: 'Runway', value: `${runway}mo`, color: runway >= 12 ? '#5A9E68' : '#C17F4E', bold: true },
  ]

  return (
    <div className="flex-1 overflow-auto p-4">
      {/* KPI strip */}
      <div className="mb-4 grid grid-cols-5 gap-2">
        {kpis.map((k, i) => (
          <div
            key={i}
            className="rounded-md border border-border bg-bg-secondary p-2"
            style={{ borderTopColor: k.color, borderTopWidth: 2 }}
          >
            <div className="text-[6px] uppercase tracking-wider text-text-ghost">
              {k.label}
            </div>
            <div className="mt-0.5 font-mono text-base font-bold">
              {k.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4" style={{ gridTemplateColumns: '5fr 3fr 2fr' }}>
        {/* Deal table */}
        <div className="rounded-md border border-border bg-bg-secondary">
          <div className="grid border-b border-border bg-bg-primary px-2 py-1" style={{ gridTemplateColumns: '2fr 1fr 80px 1fr 1fr 50px 40px' }}>
            {['Deal', 'Price', 'Fee', 'GCI', 'Net', 'Mo', 'Prob'].map((h) => (
              <div
                key={h}
                className="text-[6px] font-semibold uppercase tracking-wider text-text-invisible"
              >
                {h}
              </div>
            ))}
          </div>
          {deals.map((d) => (
            <div
              key={d.id}
              className="grid border-b border-border/50 px-2 py-1.5 transition hover:bg-bg-tertiary"
              style={{ gridTemplateColumns: '2fr 1fr 80px 1fr 1fr 50px 40px' }}
            >
              <div>
                <div className="text-2xs text-text-secondary">{d.name}</div>
                <div className="text-3xs text-text-invisible">
                  {d.stage_name}
                </div>
              </div>
              <div className="font-mono text-2xs text-text-ghost">
                {d.sale_price ? formatDollars(d.sale_price / 100) : '—'}
              </div>
              <div className="text-2xs text-text-invisible">
                {d.fee_type === 'percent'
                  ? `${d.fee_value}%`
                  : d.fee_value
                    ? formatDollars(d.fee_value)
                    : '—'}
              </div>
              <div className="font-mono text-2xs text-copper">
                {d.gross_gci ? formatDollars(d.gross_gci / 100) : '—'}
              </div>
              <div className="font-mono text-2xs font-semibold text-success">
                {d.net_gci ? formatDollars(d.net_gci / 100) : '—'}
              </div>
              <div className="text-2xs text-text-invisible">
                {d.est_close_date
                  ? MONTHS[new Date(d.est_close_date).getMonth()]
                  : '—'}
              </div>
              <div
                className="text-2xs"
                style={{
                  color: d.probability >= 80 ? '#5A9E68' : '#5a6170',
                }}
              >
                {d.probability}%
              </div>
            </div>
          ))}
        </div>

        {/* Waterfall */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-3 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            Compensation Waterfall
          </div>
          {waterfall.map((r, i) => (
            <div
              key={i}
              className="flex items-center justify-between py-1"
              style={{
                borderBottom: r.bold ? '1px solid #1e2530' : '1px solid #161b24',
              }}
            >
              <span className="text-2xs text-text-invisible">{r.label}</span>
              <span
                className="font-mono text-2xs"
                style={{
                  color: r.color,
                  fontWeight: r.bold ? 700 : 400,
                }}
              >
                {r.value}
              </span>
            </div>
          ))}
        </div>

        {/* Monthly breakdown */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-3 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            By Month
          </div>
          {MONTHS.map((m, i) => {
            const mDeals = deals.filter((d) => {
              if (!d.est_close_date) return false
              return new Date(d.est_close_date).getMonth() === i
            })
            const mGCI = mDeals.reduce(
              (s, d) => s + ((d.gross_gci || 0) * d.probability) / 100 / 100,
              0,
            )
            return (
              <div
                key={i}
                className="flex items-center justify-between py-0.5"
              >
                <span className="font-mono text-3xs text-text-invisible">
                  {m}
                </span>
                <span
                  className="font-mono text-3xs"
                  style={{
                    color: mGCI > 0 ? '#5a6170' : '#0e1117',
                  }}
                >
                  {mGCI > 0 ? formatDollars(mGCI) : '—'}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
