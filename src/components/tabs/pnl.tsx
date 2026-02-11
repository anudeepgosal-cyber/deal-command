'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { createClient } from '@/lib/supabase/client'
import { MONTHS, formatDollars, EXPENSE_CATEGORIES } from '@/lib/utils'

export function PnLTab() {
  const { deals } = useAppStore()
  const [expenses, setExpenses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadExpenses()
  }, [])

  async function loadExpenses() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user.id)
    if (data) setExpenses(data)
    setLoading(false)
  }

  // Revenue by month (net GCI after split)
  const monthlyRevenue = MONTHS.map((m, i) => {
    const monthDeals = deals.filter((d) => {
      if (d.status !== 'closed' || !d.actual_close_date) return false
      return new Date(d.actual_close_date).getMonth() === i
    })
    return monthDeals.reduce((s, d) => s + (d.net_gci || 0) / 100, 0)
  })

  // Expenses by month
  const monthlyExpenses = MONTHS.map((m, i) =>
    expenses
      .filter((e) => new Date(e.date).getMonth() === i)
      .reduce((s, e) => s + e.amount / 100, 0),
  )

  // P&L by month
  const monthlyPnL = MONTHS.map((m, i) => ({
    month: m,
    revenue: monthlyRevenue[i],
    expenses: monthlyExpenses[i],
    net: monthlyRevenue[i] - monthlyExpenses[i],
  }))

  const ytdRevenue = monthlyRevenue.reduce((s, v) => s + v, 0)
  const ytdExpenses = monthlyExpenses.reduce((s, v) => s + v, 0)
  const ytdNet = ytdRevenue - ytdExpenses

  // Expense breakdown
  const expByCat = EXPENSE_CATEGORIES.map((cat) => ({
    ...cat,
    total: expenses
      .filter((e) => e.category === cat.id)
      .reduce((s, e) => s + e.amount / 100, 0),
  })).filter((c) => c.total > 0)

  const maxBar = Math.max(...monthlyPnL.map((m) => Math.max(m.revenue, m.expenses)), 1)

  return (
    <div className="flex-1 overflow-auto p-4">
      {/* Summary cards */}
      <div className="mb-4 grid grid-cols-3 gap-3">
        {[
          { label: 'YTD Revenue', value: formatDollars(ytdRevenue), color: '#5A9E68' },
          { label: 'YTD Expenses', value: formatDollars(ytdExpenses), color: '#C45650' },
          { label: 'Net P&L', value: formatDollars(ytdNet), color: ytdNet >= 0 ? '#5A9E68' : '#C45650' },
        ].map((k, i) => (
          <div
            key={i}
            className="rounded-md border border-border bg-bg-secondary p-3"
            style={{ borderTopColor: k.color, borderTopWidth: 2 }}
          >
            <div className="text-[7px] uppercase tracking-wider text-text-ghost">
              {k.label}
            </div>
            <div className="mt-1 font-mono text-xl font-bold" style={{ color: k.color }}>
              {k.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: '3fr 2fr' }}>
        {/* Monthly P&L table */}
        <div className="rounded-md border border-border bg-bg-secondary">
          <div
            className="grid border-b border-border bg-bg-primary px-3 py-1.5"
            style={{ gridTemplateColumns: '50px 1fr 1fr 1fr 2fr' }}
          >
            {['Month', 'Revenue', 'Expenses', 'Net', ''].map((h) => (
              <div
                key={h}
                className="text-[7px] font-semibold uppercase tracking-wider text-text-invisible"
              >
                {h}
              </div>
            ))}
          </div>
          {monthlyPnL.map((m) => (
            <div
              key={m.month}
              className="grid items-center border-b border-border/30 px-3 py-1.5"
              style={{ gridTemplateColumns: '50px 1fr 1fr 1fr 2fr' }}
            >
              <span className="font-mono text-2xs text-text-ghost">{m.month}</span>
              <span className="font-mono text-2xs text-success">
                {m.revenue > 0 ? formatDollars(m.revenue) : '—'}
              </span>
              <span className="font-mono text-2xs text-danger">
                {m.expenses > 0 ? formatDollars(m.expenses) : '—'}
              </span>
              <span
                className="font-mono text-2xs font-semibold"
                style={{ color: m.net >= 0 ? '#5A9E68' : '#C45650' }}
              >
                {m.revenue > 0 || m.expenses > 0 ? formatDollars(m.net) : '—'}
              </span>
              {/* Mini bar */}
              <div className="flex items-center gap-1">
                <div className="h-3 flex-1 overflow-hidden rounded-sm bg-bg-primary">
                  <div className="flex h-full">
                    {m.revenue > 0 && (
                      <div
                        className="h-full bg-success/30"
                        style={{ width: `${(m.revenue / maxBar) * 100}%` }}
                      />
                    )}
                  </div>
                </div>
                <div className="h-3 flex-1 overflow-hidden rounded-sm bg-bg-primary">
                  <div className="flex h-full">
                    {m.expenses > 0 && (
                      <div
                        className="h-full bg-danger/30"
                        style={{ width: `${(m.expenses / maxBar) * 100}%` }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {/* YTD totals */}
          <div
            className="grid border-t border-border px-3 py-2"
            style={{ gridTemplateColumns: '50px 1fr 1fr 1fr 2fr' }}
          >
            <span className="text-2xs font-semibold text-text-dim">YTD</span>
            <span className="font-mono text-2xs font-bold text-success">
              {formatDollars(ytdRevenue)}
            </span>
            <span className="font-mono text-2xs font-bold text-danger">
              {formatDollars(ytdExpenses)}
            </span>
            <span
              className="font-mono text-2xs font-bold"
              style={{ color: ytdNet >= 0 ? '#5A9E68' : '#C45650' }}
            >
              {formatDollars(ytdNet)}
            </span>
            <span />
          </div>
        </div>

        {/* Expense breakdown */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-3 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            Expense Breakdown
          </div>
          {expByCat.length === 0 ? (
            <div className="py-4 text-center text-2xs text-text-invisible">
              No expenses recorded
            </div>
          ) : (
            expByCat.map((cat) => {
              const pct = ytdExpenses > 0 ? (cat.total / ytdExpenses) * 100 : 0
              return (
                <div key={cat.id} className="mb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xs text-text-ghost">
                      {cat.icon} {cat.label}
                    </span>
                    <span className="font-mono text-2xs text-text-dim">
                      {formatDollars(cat.total)}
                    </span>
                  </div>
                  <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-bg-primary">
                    <div
                      className="h-full rounded-full bg-danger/40"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-right font-mono text-3xs text-text-invisible">
                    {pct.toFixed(0)}%
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
