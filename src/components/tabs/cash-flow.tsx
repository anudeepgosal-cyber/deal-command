'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { createClient } from '@/lib/supabase/client'
import { MONTHS, formatDollars } from '@/lib/utils'

export function CashFlowTab() {
  const { deals } = useAppStore()
  const [expenses, setExpenses] = useState<any[]>([])
  const [monthlyBurn, setMonthlyBurn] = useState(12000)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('expenses')
        .select('*')
        .eq('user_id', user.id)
      if (data) setExpenses(data)
    }
    load()
  }, [])

  // Monthly data
  const monthly = MONTHS.map((m, i) => {
    const inflow = deals
      .filter((d) => {
        if (d.status !== 'closed' || !d.actual_close_date) return false
        return new Date(d.actual_close_date).getMonth() === i
      })
      .reduce((s, d) => s + (d.net_gci || 0) / 100, 0)

    const outflow = expenses
      .filter((e) => new Date(e.date).getMonth() === i)
      .reduce((s, e) => s + e.amount / 100, 0)

    return { month: m, inflow, outflow, net: inflow - outflow }
  })

  // Running balance
  let balance = 0
  const withBalance = monthly.map((m) => {
    balance += m.net
    return { ...m, balance }
  })

  const ytdInflow = monthly.reduce((s, m) => s + m.inflow, 0)
  const ytdOutflow = monthly.reduce((s, m) => s + m.outflow, 0)
  const ytdNet = ytdInflow - ytdOutflow

  // Projected
  const projectedInflow = deals
    .filter((d) => d.status === 'active')
    .reduce((s, d) => s + ((d.net_gci || 0) * d.probability) / 100 / 100, 0)
  const totalProjected = ytdNet + projectedInflow
  const runway = totalProjected > 0 ? Math.round(totalProjected / monthlyBurn) : 0

  const maxVal = Math.max(...monthly.map((m) => Math.max(m.inflow, m.outflow)), 1)

  return (
    <div className="flex-1 overflow-auto p-4">
      {/* KPIs */}
      <div className="mb-4 grid grid-cols-5 gap-2">
        {[
          { label: 'YTD Inflow', value: formatDollars(ytdInflow), color: '#5A9E68' },
          { label: 'YTD Outflow', value: formatDollars(ytdOutflow), color: '#C45650' },
          { label: 'YTD Net', value: formatDollars(ytdNet), color: ytdNet >= 0 ? '#5A9E68' : '#C45650' },
          { label: 'Projected Adds', value: formatDollars(projectedInflow), color: '#C17F4E' },
          { label: 'Runway', value: `${runway} months`, color: runway >= 12 ? '#5A9E68' : '#E8A838' },
        ].map((k, i) => (
          <div
            key={i}
            className="rounded-md border border-border bg-bg-secondary p-2"
            style={{ borderTopColor: k.color, borderTopWidth: 2 }}
          >
            <div className="text-[6px] uppercase tracking-wider text-text-ghost">{k.label}</div>
            <div className="mt-0.5 font-mono text-base font-bold" style={{ color: k.color }}>
              {k.value}
            </div>
          </div>
        ))}
      </div>

      {/* Monthly table */}
      <div className="rounded-md border border-border bg-bg-secondary">
        <div
          className="grid border-b border-border bg-bg-primary px-3 py-1.5"
          style={{ gridTemplateColumns: '50px 1fr 1fr 1fr 1fr 3fr' }}
        >
          {['Month', 'Inflow', 'Outflow', 'Net', 'Balance', ''].map((h) => (
            <div key={h} className="text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
              {h}
            </div>
          ))}
        </div>
        {withBalance.map((m) => (
          <div
            key={m.month}
            className="grid items-center border-b border-border/30 px-3 py-2"
            style={{ gridTemplateColumns: '50px 1fr 1fr 1fr 1fr 3fr' }}
          >
            <span className="font-mono text-2xs text-text-ghost">{m.month}</span>
            <span className="font-mono text-2xs text-success">
              {m.inflow > 0 ? formatDollars(m.inflow) : '—'}
            </span>
            <span className="font-mono text-2xs text-danger">
              {m.outflow > 0 ? formatDollars(m.outflow) : '—'}
            </span>
            <span
              className="font-mono text-2xs font-semibold"
              style={{ color: m.net >= 0 ? '#5A9E68' : '#C45650' }}
            >
              {m.inflow > 0 || m.outflow > 0 ? formatDollars(m.net) : '—'}
            </span>
            <span
              className="font-mono text-2xs"
              style={{ color: m.balance >= 0 ? '#6B9FC4' : '#C45650' }}
            >
              {m.balance !== 0 ? formatDollars(m.balance) : '—'}
            </span>
            {/* Visual bar */}
            <div className="flex items-center gap-1">
              <div className="flex h-4 flex-1 gap-px">
                {m.inflow > 0 && (
                  <div
                    className="rounded-sm bg-success/25"
                    style={{ width: `${(m.inflow / maxVal) * 50}%` }}
                  />
                )}
                {m.outflow > 0 && (
                  <div
                    className="rounded-sm bg-danger/25"
                    style={{ width: `${(m.outflow / maxVal) * 50}%` }}
                  />
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Totals */}
        <div
          className="grid border-t border-border px-3 py-2"
          style={{ gridTemplateColumns: '50px 1fr 1fr 1fr 1fr 3fr' }}
        >
          <span className="text-2xs font-bold text-text-dim">YTD</span>
          <span className="font-mono text-2xs font-bold text-success">{formatDollars(ytdInflow)}</span>
          <span className="font-mono text-2xs font-bold text-danger">{formatDollars(ytdOutflow)}</span>
          <span className="font-mono text-2xs font-bold" style={{ color: ytdNet >= 0 ? '#5A9E68' : '#C45650' }}>
            {formatDollars(ytdNet)}
          </span>
          <span className="font-mono text-2xs font-bold text-blue">{formatDollars(balance)}</span>
          <span />
        </div>
      </div>

      {/* Burn rate editor */}
      <div className="mt-4 flex items-center gap-3 rounded-md border border-border bg-bg-secondary p-3">
        <span className="text-2xs text-text-ghost">Monthly Burn Rate:</span>
        <input
          type="number"
          value={monthlyBurn}
          onChange={(e) => setMonthlyBurn(+e.target.value)}
          className="w-24 rounded border border-border bg-bg-primary px-2 py-1 font-mono text-2xs text-text-dim outline-none focus:border-copper"
        />
        <span className="text-2xs text-text-invisible">
          → {runway} months runway at current balance
        </span>
      </div>
    </div>
  )
}
