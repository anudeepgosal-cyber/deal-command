'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { EXPENSE_CATEGORIES, MONTHS, formatDollars } from '@/lib/utils'
import { Plus, X } from 'lucide-react'

interface Expense {
  id: string
  date: string
  description: string
  amount: number
  category: string
  is_deductible: boolean
  vendor: string | null
  receipt_url: string | null
}

export function ExpensesTab() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    amount: '',
    category: 'subscriptions',
    vendor: '',
    is_deductible: true,
  })
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadExpenses()
  }, [])

  async function loadExpenses() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })

    if (data) setExpenses(data)
    setLoading(false)
  }

  async function handleSubmit() {
    if (!form.description || !form.amount) return

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('expenses')
      .insert({
        user_id: user.id,
        date: form.date,
        description: form.description,
        amount: Math.round(parseFloat(form.amount) * 100),
        category: form.category,
        vendor: form.vendor || null,
        is_deductible: form.is_deductible,
      })
      .select()
      .single()

    if (data) {
      setExpenses((prev) => [data, ...prev])
      setForm({
        date: new Date().toISOString().split('T')[0],
        description: '',
        amount: '',
        category: 'subscriptions',
        vendor: '',
        is_deductible: true,
      })
      setShowForm(false)
    }
  }

  // Category totals
  const catTotals = EXPENSE_CATEGORIES.map((cat) => ({
    ...cat,
    total: expenses
      .filter((e) => e.category === cat.id)
      .reduce((s, e) => s + e.amount, 0),
    count: expenses.filter((e) => e.category === cat.id).length,
  })).filter((c) => c.total > 0)

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0) / 100
  const deductible =
    expenses.filter((e) => e.is_deductible).reduce((s, e) => s + e.amount, 0) /
    100

  // Monthly totals
  const monthlyTotals = MONTHS.map((m, i) => ({
    month: m,
    total: expenses
      .filter((e) => new Date(e.date).getMonth() === i)
      .reduce((s, e) => s + e.amount, 0) / 100,
  }))

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Summary sidebar */}
      <div className="w-52 overflow-auto border-r border-border bg-bg-sidebar p-3">
        <div className="mb-3">
          <div className="text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
            YTD Total
          </div>
          <div className="font-mono text-lg font-bold text-danger">
            {formatDollars(totalExpenses)}
          </div>
          <div className="text-3xs text-text-invisible">
            Deductible: {formatDollars(deductible)}
          </div>
        </div>

        <div className="mb-1 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
          By Category
        </div>
        {catTotals.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center gap-2 border-b border-border/30 py-1.5"
          >
            <span className="text-2xs">{cat.icon}</span>
            <span className="flex-1 text-2xs text-text-ghost">{cat.label}</span>
            <span className="font-mono text-2xs text-text-dim">
              {formatDollars(cat.total / 100)}
            </span>
          </div>
        ))}

        <div className="mb-1 mt-4 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
          Monthly
        </div>
        {monthlyTotals.map((m) => (
          <div
            key={m.month}
            className="flex items-center justify-between py-0.5"
          >
            <span className="font-mono text-3xs text-text-invisible">
              {m.month}
            </span>
            <span
              className="font-mono text-3xs"
              style={{ color: m.total > 0 ? '#5a6170' : '#0e1117' }}
            >
              {m.total > 0 ? formatDollars(m.total) : '—'}
            </span>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-auto p-4">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div className="text-2xs text-text-ghost">
            {expenses.length} expenses
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1 rounded border border-copper/20 bg-copper/10 px-2 py-1 text-3xs font-semibold text-copper transition hover:bg-copper/20"
          >
            {showForm ? <X size={10} /> : <Plus size={10} />}
            {showForm ? 'Cancel' : 'Add Expense'}
          </button>
        </div>

        {/* Quick-add form */}
        {showForm && (
          <div className="mb-4 rounded-md border border-border bg-bg-secondary p-3">
            <div className="grid grid-cols-6 gap-2">
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="rounded border border-border bg-bg-primary px-2 py-1.5 text-2xs text-text-dim outline-none focus:border-copper"
              />
              <input
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Description"
                className="col-span-2 rounded border border-border bg-bg-primary px-2 py-1.5 text-2xs text-text-dim outline-none focus:border-copper"
              />
              <input
                type="number"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="Amount"
                className="rounded border border-border bg-bg-primary px-2 py-1.5 font-mono text-2xs text-text-dim outline-none focus:border-copper"
              />
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                className="rounded border border-border bg-bg-primary px-2 py-1.5 text-2xs text-text-dim outline-none focus:border-copper"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.label}
                  </option>
                ))}
              </select>
              <button
                onClick={handleSubmit}
                className="rounded bg-gradient-to-r from-copper to-copper-dark px-3 py-1.5 text-2xs font-semibold text-white transition hover:opacity-90"
              >
                Save
              </button>
            </div>
          </div>
        )}

        {/* Expense list */}
        {expenses.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <div className="mb-2 text-2xl opacity-10">💳</div>
              <div className="text-2xs text-text-invisible">
                No expenses recorded yet
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-md border border-border bg-bg-secondary">
            <div
              className="grid border-b border-border bg-bg-primary px-3 py-1.5"
              style={{ gridTemplateColumns: '80px 2fr 1fr 1fr 60px' }}
            >
              {['Date', 'Description', 'Category', 'Amount', 'Ded.'].map(
                (h) => (
                  <div
                    key={h}
                    className="text-[7px] font-semibold uppercase tracking-wider text-text-invisible"
                  >
                    {h}
                  </div>
                ),
              )}
            </div>
            {expenses.map((e) => {
              const cat = EXPENSE_CATEGORIES.find((c) => c.id === e.category)
              return (
                <div
                  key={e.id}
                  className="grid border-b border-border/30 px-3 py-1.5 transition hover:bg-bg-tertiary"
                  style={{ gridTemplateColumns: '80px 2fr 1fr 1fr 60px' }}
                >
                  <span className="font-mono text-2xs text-text-invisible">
                    {new Date(e.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  <div>
                    <div className="text-2xs text-text-secondary">
                      {e.description}
                    </div>
                    {e.vendor && (
                      <div className="text-3xs text-text-invisible">
                        {e.vendor}
                      </div>
                    )}
                  </div>
                  <span className="text-2xs text-text-ghost">
                    {cat?.icon} {cat?.label}
                  </span>
                  <span className="font-mono text-2xs text-danger">
                    {formatDollars(e.amount / 100)}
                  </span>
                  <span className="text-3xs">
                    {e.is_deductible ? (
                      <span className="text-success">✓ Yes</span>
                    ) : (
                      <span className="text-text-invisible">No</span>
                    )}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
