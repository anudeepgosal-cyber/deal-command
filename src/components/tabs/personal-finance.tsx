'use client'

import { useState } from 'react'
import { formatDollars } from '@/lib/utils'
import { Plus, Download, X } from 'lucide-react'

interface LineItem {
  id: string
  label: string
  value: number
}

const INIT_ASSETS: LineItem[] = [
  { id: 'a1', label: 'Checking / Savings', value: 85000 },
  { id: 'a2', label: 'Brokerage Account', value: 42000 },
  { id: 'a3', label: '401(k) / IRA', value: 128000 },
  { id: 'a4', label: 'Real Estate (Primary)', value: 0 },
  { id: 'a5', label: 'Real Estate (Investment)', value: 0 },
  { id: 'a6', label: 'Business Interest (Alterra)', value: 150000 },
  { id: 'a7', label: 'Vehicle(s)', value: 28000 },
  { id: 'a8', label: 'Other Assets', value: 15000 },
]

const INIT_LIABILITIES: LineItem[] = [
  { id: 'l1', label: 'Mortgage (Primary)', value: 0 },
  { id: 'l2', label: 'Auto Loan', value: 12000 },
  { id: 'l3', label: 'Student Loans', value: 0 },
  { id: 'l4', label: 'Credit Cards', value: 3500 },
  { id: 'l5', label: 'Tax Liability (Est.)', value: 45000 },
  { id: 'l6', label: 'Other Liabilities', value: 0 },
]

export function PersonalFinanceTab() {
  const [assets, setAssets] = useState(INIT_ASSETS)
  const [liabilities, setLiabilities] = useState(INIT_LIABILITIES)

  const totalAssets = assets.reduce((s, a) => s + a.value, 0)
  const totalLiabilities = liabilities.reduce((s, l) => s + l.value, 0)
  const netWorth = totalAssets - totalLiabilities
  const dtiIndicative = totalLiabilities > 0 && totalAssets > 0
    ? ((totalLiabilities / totalAssets) * 100).toFixed(1)
    : '0'

  function updateItem(
    list: LineItem[],
    setList: (v: LineItem[]) => void,
    id: string,
    value: number,
  ) {
    setList(list.map(i => (i.id === id ? { ...i, value } : i)))
  }

  function addItem(setList: (fn: (p: LineItem[]) => LineItem[]) => void, prefix: string) {
    setList(prev => [
      ...prev,
      { id: `${prefix}${Date.now()}`, label: '', value: 0 },
    ])
  }

  function removeItem(list: LineItem[], setList: (v: LineItem[]) => void, id: string) {
    setList(list.filter(i => i.id !== id))
  }

  return (
    <div className="flex-1 overflow-auto p-4">
      {/* Net worth strip */}
      <div className="mb-4 grid grid-cols-4 gap-3">
        {[
          { label: 'Total Assets', value: formatDollars(totalAssets), color: '#5A9E68' },
          { label: 'Total Liabilities', value: formatDollars(totalLiabilities), color: '#C45650' },
          { label: 'Net Worth', value: formatDollars(netWorth), color: netWorth >= 0 ? '#6B9FC4' : '#C45650' },
          { label: 'Leverage Ratio', value: `${dtiIndicative}%`, color: '#C17F4E' },
        ].map((k, i) => (
          <div
            key={i}
            className="rounded-md border border-border bg-bg-secondary p-3"
            style={{ borderTopColor: k.color, borderTopWidth: 2 }}
          >
            <div className="text-[7px] uppercase tracking-wider text-text-ghost">{k.label}</div>
            <div className="mt-1 font-mono text-xl font-bold" style={{ color: k.color }}>
              {k.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Assets */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[7px] font-semibold uppercase tracking-wider text-success">
              Assets
            </span>
            <button
              onClick={() => addItem(setAssets, 'a')}
              className="flex items-center gap-0.5 rounded border border-success/20 bg-success/10 px-1.5 py-0.5 text-3xs text-success transition hover:bg-success/15"
            >
              <Plus size={9} /> Add
            </button>
          </div>
          {assets.map(a => (
            <div key={a.id} className="mb-1 flex items-center gap-2">
              <input
                value={a.label}
                onChange={e =>
                  setAssets(assets.map(x => (x.id === a.id ? { ...x, label: e.target.value } : x)))
                }
                className="flex-1 rounded border border-border bg-bg-primary px-2 py-1.5 text-2xs text-text-secondary outline-none focus:border-copper"
                placeholder="Asset name"
              />
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-2xs text-text-invisible">
                  $
                </span>
                <input
                  type="number"
                  value={a.value || ''}
                  onChange={e => updateItem(assets, setAssets, a.id, +e.target.value)}
                  className="w-28 rounded border border-border bg-bg-primary py-1.5 pl-5 pr-2 text-right font-mono text-2xs text-text-dim outline-none focus:border-copper"
                />
              </div>
              <button
                onClick={() => removeItem(assets, setAssets, a.id)}
                className="text-text-invisible transition hover:text-danger"
              >
                <X size={10} />
              </button>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t border-border pt-2">
            <span className="text-2xs font-semibold text-text-dim">Total Assets</span>
            <span className="font-mono text-2xs font-bold text-success">
              {formatDollars(totalAssets)}
            </span>
          </div>
        </div>

        {/* Liabilities */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[7px] font-semibold uppercase tracking-wider text-danger">
              Liabilities
            </span>
            <button
              onClick={() => addItem(setLiabilities, 'l')}
              className="flex items-center gap-0.5 rounded border border-danger/20 bg-danger/10 px-1.5 py-0.5 text-3xs text-danger transition hover:bg-danger/15"
            >
              <Plus size={9} /> Add
            </button>
          </div>
          {liabilities.map(l => (
            <div key={l.id} className="mb-1 flex items-center gap-2">
              <input
                value={l.label}
                onChange={e =>
                  setLiabilities(
                    liabilities.map(x => (x.id === l.id ? { ...x, label: e.target.value } : x)),
                  )
                }
                className="flex-1 rounded border border-border bg-bg-primary px-2 py-1.5 text-2xs text-text-secondary outline-none focus:border-copper"
                placeholder="Liability name"
              />
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-2xs text-text-invisible">
                  $
                </span>
                <input
                  type="number"
                  value={l.value || ''}
                  onChange={e => updateItem(liabilities, setLiabilities, l.id, +e.target.value)}
                  className="w-28 rounded border border-border bg-bg-primary py-1.5 pl-5 pr-2 text-right font-mono text-2xs text-text-dim outline-none focus:border-copper"
                />
              </div>
              <button
                onClick={() => removeItem(liabilities, setLiabilities, l.id)}
                className="text-text-invisible transition hover:text-danger"
              >
                <X size={10} />
              </button>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t border-border pt-2">
            <span className="text-2xs font-semibold text-text-dim">Total Liabilities</span>
            <span className="font-mono text-2xs font-bold text-danger">
              {formatDollars(totalLiabilities)}
            </span>
          </div>
        </div>
      </div>

      {/* Export bar */}
      <div className="mt-4 flex items-center gap-3 rounded-md border border-border bg-bg-secondary p-3">
        <button className="flex items-center gap-1 rounded border border-copper/20 bg-copper/10 px-3 py-1.5 text-2xs font-semibold text-copper transition hover:bg-copper/20">
          <Download size={11} /> Export PDF (Lender-Ready)
        </button>
        <span className="text-3xs text-text-invisible">
          Formatted per standard PFS template for bank/lender submission
        </span>
      </div>
    </div>
  )
}
