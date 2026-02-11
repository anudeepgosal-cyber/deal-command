'use client'

import { useState } from 'react'
import { formatDollars } from '@/lib/utils'
import { Calculator, TrendingUp, Building, DollarSign } from 'lucide-react'

export function ValuationTab() {
  // Property info
  const [propertyName, setPropertyName] = useState('')
  const [keys, setKeys] = useState(120)
  const [yearBuilt, setYearBuilt] = useState(2010)

  // Income approach
  const [revenue, setRevenue] = useState(3200000)
  const [expenses, setExpenses] = useState(2100000)
  const [capRate, setCapRate] = useState(8.5)
  const [ffReserve, setFfReserve] = useState(4)

  // Comps
  const [comps, setComps] = useState([
    { name: 'Hampton Inn Similar Market', price: 11500000, keys: 110, ppk: 104545 },
    { name: 'Holiday Inn Express Nearby', price: 9800000, keys: 95, ppk: 103158 },
    { name: 'Fairfield Inn Regional', price: 13200000, keys: 133, ppk: 99248 },
  ])

  // Replacement cost
  const [landValue, setLandValue] = useState(2000000)
  const [costPerKey, setCostPerKey] = useState(165000)
  const [depreciation, setDepreciation] = useState(20)

  // Income approach calc
  const noi = revenue - expenses
  const noiAfterReserve = noi - (revenue * ffReserve / 100)
  const incomeValue = capRate > 0 ? noiAfterReserve / (capRate / 100) : 0
  const incomePPK = keys > 0 ? incomeValue / keys : 0

  // Comps approach
  const avgPPK = comps.length > 0
    ? comps.reduce((s, c) => s + c.ppk, 0) / comps.length
    : 0
  const compsValue = avgPPK * keys
  const compsPPK = avgPPK

  // Replacement cost
  const replacementGross = landValue + (costPerKey * keys)
  const replacementValue = replacementGross * (1 - depreciation / 100)
  const replacementPPK = keys > 0 ? replacementValue / keys : 0

  // Blended
  const blendedValue = (incomeValue * 0.5 + compsValue * 0.3 + replacementValue * 0.2)
  const blendedPPK = keys > 0 ? blendedValue / keys : 0

  // DSCR sensitivity
  const dscrs = [6, 7, 8, 8.5, 9, 9.5, 10].map(cr => ({
    cap: cr,
    value: noiAfterReserve / (cr / 100),
    ppk: keys > 0 ? (noiAfterReserve / (cr / 100)) / keys : 0,
  }))

  return (
    <div className="flex-1 overflow-auto p-4">
      {/* Property header */}
      <div className="mb-4 flex items-center gap-3">
        <input
          value={propertyName}
          onChange={e => setPropertyName(e.target.value)}
          placeholder="Property Name"
          className="rounded border border-border bg-bg-secondary px-3 py-1.5 text-sm font-semibold text-text-secondary outline-none focus:border-copper"
        />
        <div className="flex gap-2">
          <div>
            <label className="text-3xs text-text-invisible">Keys</label>
            <input type="number" value={keys} onChange={e => setKeys(+e.target.value)} className="ml-1 w-16 rounded border border-border bg-bg-secondary px-2 py-1 font-mono text-2xs text-text-dim outline-none focus:border-copper" />
          </div>
          <div>
            <label className="text-3xs text-text-invisible">Year</label>
            <input type="number" value={yearBuilt} onChange={e => setYearBuilt(+e.target.value)} className="ml-1 w-16 rounded border border-border bg-bg-secondary px-2 py-1 font-mono text-2xs text-text-dim outline-none focus:border-copper" />
          </div>
        </div>
      </div>

      {/* Value summary strip */}
      <div className="mb-4 grid grid-cols-4 gap-2">
        {[
          { label: 'Income Approach', value: formatDollars(incomeValue), ppk: formatDollars(incomePPK), color: '#5A9E68', weight: '50%' },
          { label: 'Comps Approach', value: formatDollars(compsValue), ppk: formatDollars(compsPPK), color: '#6B9FC4', weight: '30%' },
          { label: 'Replacement Cost', value: formatDollars(replacementValue), ppk: formatDollars(replacementPPK), color: '#8F84B8', weight: '20%' },
          { label: 'Blended Value', value: formatDollars(blendedValue), ppk: formatDollars(blendedPPK), color: '#C17F4E', weight: '' },
        ].map((v, i) => (
          <div key={i} className="rounded-md border border-border bg-bg-secondary p-2.5" style={{ borderTopColor: v.color, borderTopWidth: 2 }}>
            <div className="flex items-center justify-between">
              <span className="text-[7px] uppercase tracking-wider text-text-ghost">{v.label}</span>
              {v.weight && <span className="text-[6px] text-text-invisible">{v.weight}</span>}
            </div>
            <div className="mt-1 font-mono text-lg font-bold" style={{ color: v.color }}>{v.value}</div>
            <div className="font-mono text-3xs text-text-invisible">{v.ppk}/key</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
        {/* Income approach */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-3 flex items-center gap-1 text-2xs font-semibold text-success">
            <TrendingUp size={12} /> Income Approach
          </div>
          {[
            { label: 'Revenue', value: revenue, set: setRevenue },
            { label: 'Expenses', value: expenses, set: setExpenses },
          ].map(f => (
            <div key={f.label} className="mb-2">
              <label className="text-3xs text-text-invisible">{f.label}</label>
              <input type="number" value={f.value} onChange={e => f.set(+e.target.value)} className="mt-0.5 w-full rounded border border-border bg-bg-primary px-2 py-1 font-mono text-2xs text-text-dim outline-none focus:border-copper" />
            </div>
          ))}
          <div className="mb-2 flex gap-2">
            <div className="flex-1">
              <label className="text-3xs text-text-invisible">Cap Rate %</label>
              <input type="number" step="0.1" value={capRate} onChange={e => setCapRate(+e.target.value)} className="mt-0.5 w-full rounded border border-border bg-bg-primary px-2 py-1 font-mono text-2xs text-text-dim outline-none focus:border-copper" />
            </div>
            <div className="flex-1">
              <label className="text-3xs text-text-invisible">FF&E Reserve %</label>
              <input type="number" step="0.5" value={ffReserve} onChange={e => setFfReserve(+e.target.value)} className="mt-0.5 w-full rounded border border-border bg-bg-primary px-2 py-1 font-mono text-2xs text-text-dim outline-none focus:border-copper" />
            </div>
          </div>
          <div className="mt-3 border-t border-border pt-2">
            {[
              { l: 'NOI', v: formatDollars(noi), c: '#5a6170' },
              { l: `FF&E (${ffReserve}%)`, v: `-${formatDollars(revenue * ffReserve / 100)}`, c: '#C45650' },
              { l: 'NOI after Reserve', v: formatDollars(noiAfterReserve), c: '#e2e4e9', b: true },
              { l: `Value @ ${capRate}%`, v: formatDollars(incomeValue), c: '#5A9E68', b: true },
            ].map((r, i) => (
              <div key={i} className="flex justify-between py-0.5" style={{ borderBottom: r.b ? '1px solid #1e2530' : '1px solid #161b24' }}>
                <span className="text-2xs text-text-invisible">{r.l}</span>
                <span className="font-mono text-2xs" style={{ color: r.c, fontWeight: r.b ? 700 : 400 }}>{r.v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Comps */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-3 flex items-center gap-1 text-2xs font-semibold text-blue">
            <Building size={12} /> Sales Comps
          </div>
          {comps.map((c, i) => (
            <div key={i} className="mb-2 rounded border border-border bg-bg-primary p-2">
              <div className="text-2xs font-medium text-text-secondary">{c.name}</div>
              <div className="flex gap-3 text-3xs">
                <span><span className="text-text-invisible">Price </span><span className="font-mono text-text-dim">{formatDollars(c.price)}</span></span>
                <span><span className="text-text-invisible">Keys </span><span className="font-mono text-text-dim">{c.keys}</span></span>
                <span><span className="text-text-invisible">$/Key </span><span className="font-mono text-copper">{formatDollars(c.ppk)}</span></span>
              </div>
            </div>
          ))}
          <div className="mt-2 border-t border-border pt-2">
            <div className="flex justify-between">
              <span className="text-2xs text-text-ghost">Avg $/Key</span>
              <span className="font-mono text-2xs font-bold text-blue">{formatDollars(avgPPK)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-2xs text-text-ghost">Indicated Value</span>
              <span className="font-mono text-2xs font-bold text-blue">{formatDollars(compsValue)}</span>
            </div>
          </div>
        </div>

        {/* Replacement + Cap Rate Sensitivity */}
        <div className="space-y-3">
          <div className="rounded-md border border-border bg-bg-secondary p-3">
            <div className="mb-3 flex items-center gap-1 text-2xs font-semibold text-purple">
              <Calculator size={12} /> Replacement Cost
            </div>
            <div className="mb-2">
              <label className="text-3xs text-text-invisible">Land Value</label>
              <input type="number" value={landValue} onChange={e => setLandValue(+e.target.value)} className="mt-0.5 w-full rounded border border-border bg-bg-primary px-2 py-1 font-mono text-2xs text-text-dim outline-none focus:border-copper" />
            </div>
            <div className="mb-2 flex gap-2">
              <div className="flex-1">
                <label className="text-3xs text-text-invisible">Cost/Key</label>
                <input type="number" value={costPerKey} onChange={e => setCostPerKey(+e.target.value)} className="mt-0.5 w-full rounded border border-border bg-bg-primary px-2 py-1 font-mono text-2xs text-text-dim outline-none focus:border-copper" />
              </div>
              <div className="flex-1">
                <label className="text-3xs text-text-invisible">Deprec %</label>
                <input type="number" value={depreciation} onChange={e => setDepreciation(+e.target.value)} className="mt-0.5 w-full rounded border border-border bg-bg-primary px-2 py-1 font-mono text-2xs text-text-dim outline-none focus:border-copper" />
              </div>
            </div>
            <div className="flex justify-between border-t border-border pt-2">
              <span className="text-2xs text-text-ghost">Depreciated Value</span>
              <span className="font-mono text-2xs font-bold text-purple">{formatDollars(replacementValue)}</span>
            </div>
          </div>

          {/* Cap rate sensitivity */}
          <div className="rounded-md border border-border bg-bg-secondary p-3">
            <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
              Cap Rate Sensitivity
            </div>
            {dscrs.map(d => (
              <div key={d.cap} className="flex items-center justify-between py-0.5" style={{ borderBottom: d.cap === capRate ? '1px solid #c17f4e30' : '1px solid #161b24' }}>
                <span className="font-mono text-2xs" style={{ color: d.cap === capRate ? '#c17f4e' : '#3a4050' }}>{d.cap}%</span>
                <span className="font-mono text-2xs" style={{ color: d.cap === capRate ? '#c17f4e' : '#5a6170' }}>{formatDollars(d.value)}</span>
                <span className="font-mono text-3xs text-text-invisible">{formatDollars(d.ppk)}/k</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
