'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { createClient } from '@/lib/supabase/client'
import { formatDollars } from '@/lib/utils'

const TAX_QUARTERS = [
  { label: 'Q1', due: 'Apr 15', months: [0, 1, 2] },
  { label: 'Q2', due: 'Jun 15', months: [3, 4, 5] },
  { label: 'Q3', due: 'Sep 15', months: [6, 7, 8] },
  { label: 'Q4', due: 'Jan 15', months: [9, 10, 11] },
]

const DEDUCTION_CATS = [
  { id: 'home_office', label: 'Home Office', default: 1800 },
  { id: 'vehicle', label: 'Vehicle/Mileage', default: 3200 },
  { id: 'marketing', label: 'Marketing', default: 0 },
  { id: 'travel', label: 'Travel', default: 0 },
  { id: 'subscriptions', label: 'Tech/Subscriptions', default: 0 },
  { id: 'entertainment', label: 'Entertainment/Client', default: 0 },
  { id: 'dues', label: 'Dues & Memberships', default: 2400 },
  { id: 'insurance', label: 'Insurance', default: 4800 },
  { id: 'legal', label: 'Legal/Accounting', default: 3000 },
  { id: 'other', label: 'Other', default: 0 },
]

export function TaxPlanningTab() {
  const { deals } = useAppStore()
  const [expenses, setExpenses] = useState<any[]>([])
  const [taxPayments, setTaxPayments] = useState<any[]>([])
  const [taxRate, setTaxRate] = useState(42)
  const [selfEmployRate, setSelfEmployRate] = useState(15.3)
  const supabase = createClient()

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: exp } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user.id)
    if (exp) setExpenses(exp)

    const { data: tp } = await supabase
      .from('tax_payments')
      .select('*')
      .eq('user_id', user.id)
    if (tp) setTaxPayments(tp)
  }

  // Income
  const closedNet = deals
    .filter((d) => d.status === 'closed')
    .reduce((s, d) => s + (d.net_gci || 0) / 100, 0)
  const weightedNet = deals
    .filter((d) => d.status === 'active')
    .reduce((s, d) => s + ((d.net_gci || 0) * d.probability) / 100 / 100, 0)
  const projectedIncome = closedNet + weightedNet

  // Deductions
  const deductibleExpenses = expenses
    .filter((e) => e.is_deductible)
    .reduce((s, e) => s + e.amount / 100, 0)

  const standardDeductions = DEDUCTION_CATS.reduce((s, c) => {
    // Pull actual from expenses if category matches
    const actual = expenses
      .filter((e) => e.category === c.id && e.is_deductible)
      .reduce((s2, e) => s2 + e.amount / 100, 0)
    return s + (actual > 0 ? actual : c.default)
  }, 0)

  const totalDeductions = Math.max(deductibleExpenses, standardDeductions)
  const taxableIncome = Math.max(0, projectedIncome - totalDeductions)

  // Tax calculations
  const incomeTax = taxableIncome * (taxRate / 100)
  const seTax = taxableIncome * 0.9235 * (selfEmployRate / 100)
  const totalTax = incomeTax + seTax
  const afterTax = projectedIncome - totalTax

  // Quarterly breakdown
  const quarterlyPayment = totalTax / 4
  const totalPaid = taxPayments.reduce((s, tp) => s + (tp.amount || 0) / 100, 0)
  const remaining = totalTax - totalPaid

  return (
    <div className="flex-1 overflow-auto p-4">
      {/* Top KPIs */}
      <div className="mb-4 grid grid-cols-5 gap-2">
        {[
          { label: 'Projected Income', value: formatDollars(projectedIncome), color: '#5A9E68' },
          { label: 'Deductions', value: formatDollars(totalDeductions), color: '#6B9FC4' },
          { label: 'Taxable Income', value: formatDollars(taxableIncome), color: '#C17F4E' },
          { label: 'Est. Tax', value: formatDollars(totalTax), color: '#C45650' },
          { label: 'After Tax', value: formatDollars(afterTax), color: '#8F84B8' },
        ].map((k, i) => (
          <div
            key={i}
            className="rounded-md border border-border bg-bg-secondary p-2"
            style={{ borderTopColor: k.color, borderTopWidth: 2 }}
          >
            <div className="text-[6px] uppercase tracking-wider text-text-ghost">
              {k.label}
            </div>
            <div className="mt-0.5 font-mono text-base font-bold" style={{ color: k.color }}>
              {k.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: '2fr 2fr 1.5fr' }}>
        {/* Tax computation */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-3 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            Tax Computation
          </div>
          {[
            { label: 'Closed Net GCI', value: formatDollars(closedNet), color: '#5A9E68', bold: false },
            { label: 'Weighted Pipeline', value: formatDollars(weightedNet), color: '#C17F4E', bold: false },
            { label: 'Projected Income', value: formatDollars(projectedIncome), color: '#e2e4e9', bold: true },
            { label: 'Total Deductions', value: `-${formatDollars(totalDeductions)}`, color: '#6B9FC4', bold: false },
            { label: 'Taxable Income', value: formatDollars(taxableIncome), color: '#C17F4E', bold: true },
            { label: `Income Tax (${taxRate}%)`, value: `-${formatDollars(incomeTax)}`, color: '#C45650', bold: false },
            { label: `SE Tax (${selfEmployRate}%)`, value: `-${formatDollars(seTax)}`, color: '#C45650', bold: false },
            { label: 'Total Tax', value: formatDollars(totalTax), color: '#C45650', bold: true },
            { label: 'Effective Rate', value: `${projectedIncome > 0 ? ((totalTax / projectedIncome) * 100).toFixed(1) : 0}%`, color: '#E8A838', bold: false },
            { label: 'After Tax', value: formatDollars(afterTax), color: '#5A9E68', bold: true },
          ].map((r, i) => (
            <div
              key={i}
              className="flex items-center justify-between py-1"
              style={{ borderBottom: r.bold ? '1px solid #1e2530' : '1px solid #161b24' }}
            >
              <span className="text-2xs text-text-invisible">{r.label}</span>
              <span
                className="font-mono text-2xs"
                style={{ color: r.color, fontWeight: r.bold ? 700 : 400 }}
              >
                {r.value}
              </span>
            </div>
          ))}

          {/* Rate adjusters */}
          <div className="mt-3 flex gap-3">
            <div>
              <label className="text-3xs text-text-invisible">Tax Rate %</label>
              <input
                type="number"
                value={taxRate}
                onChange={(e) => setTaxRate(+e.target.value)}
                className="mt-0.5 w-16 rounded border border-border bg-bg-primary px-2 py-1 font-mono text-3xs text-text-dim outline-none focus:border-copper"
              />
            </div>
            <div>
              <label className="text-3xs text-text-invisible">SE Rate %</label>
              <input
                type="number"
                value={selfEmployRate}
                onChange={(e) => setSelfEmployRate(+e.target.value)}
                className="mt-0.5 w-16 rounded border border-border bg-bg-primary px-2 py-1 font-mono text-3xs text-text-dim outline-none focus:border-copper"
              />
            </div>
          </div>
        </div>

        {/* Quarterly estimates */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-3 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            Quarterly Estimates
          </div>
          {TAX_QUARTERS.map((q) => {
            const qPayments = taxPayments.filter((tp) => tp.quarter === q.label)
            const qPaid = qPayments.reduce((s, tp) => s + (tp.amount || 0) / 100, 0)
            const qDue = quarterlyPayment - qPaid
            const isPaid = qPaid >= quarterlyPayment

            return (
              <div
                key={q.label}
                className="mb-2 rounded border border-border bg-bg-primary p-2.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xs font-semibold text-text-secondary">
                      {q.label}
                    </span>
                    <span className="ml-2 text-3xs text-text-invisible">
                      Due {q.due}
                    </span>
                  </div>
                  <span
                    className="rounded px-1.5 py-0.5 text-3xs font-semibold"
                    style={{
                      color: isPaid ? '#5A9E68' : '#E8A838',
                      background: isPaid ? '#5A9E6812' : '#E8A83812',
                    }}
                  >
                    {isPaid ? '✓ Paid' : 'Due'}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-2xs">
                  <span className="text-text-ghost">
                    Target: <span className="font-mono text-text-dim">{formatDollars(quarterlyPayment)}</span>
                  </span>
                  <span className="text-text-ghost">
                    Paid: <span className="font-mono text-success">{formatDollars(qPaid)}</span>
                  </span>
                </div>
                {!isPaid && qDue > 0 && (
                  <div className="mt-1 text-right font-mono text-2xs text-warning">
                    Remaining: {formatDollars(qDue)}
                  </div>
                )}
              </div>
            )
          })}

          {/* Summary */}
          <div className="mt-3 border-t border-border pt-2">
            <div className="flex justify-between text-2xs">
              <span className="text-text-ghost">Total Paid</span>
              <span className="font-mono font-semibold text-success">
                {formatDollars(totalPaid)}
              </span>
            </div>
            <div className="flex justify-between text-2xs">
              <span className="text-text-ghost">Remaining</span>
              <span className="font-mono font-semibold text-danger">
                {formatDollars(remaining)}
              </span>
            </div>
          </div>
        </div>

        {/* Deductions */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-3 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            Deductions
          </div>
          {DEDUCTION_CATS.map((cat) => {
            const actual = expenses
              .filter((e) => e.category === cat.id && e.is_deductible)
              .reduce((s, e) => s + e.amount / 100, 0)
            const val = actual > 0 ? actual : cat.default

            return (
              <div
                key={cat.id}
                className="flex items-center justify-between border-b border-border/30 py-1"
              >
                <span className="text-2xs text-text-ghost">{cat.label}</span>
                <span
                  className="font-mono text-2xs"
                  style={{ color: val > 0 ? '#5a6170' : '#1a1f2a' }}
                >
                  {val > 0 ? formatDollars(val) : '—'}
                </span>
              </div>
            )
          })}
          <div className="mt-2 flex justify-between border-t border-border pt-2">
            <span className="text-2xs font-semibold text-text-dim">Total</span>
            <span className="font-mono text-2xs font-bold text-blue">
              {formatDollars(totalDeductions)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
