'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { formatDollars } from '@/lib/utils'
import { FileText, Download, Eye, Settings, ChevronRight, Loader2 } from 'lucide-react'

const REPORT_TYPES = [
  {
    id: 'om',
    label: 'Offering Memorandum',
    icon: '📑',
    description: 'Full marketing package with financials, photos, market analysis, and buyer targeting.',
    sections: ['Executive Summary', 'Investment Highlights', 'Property Overview', 'Financial Summary', 'Market Analysis', 'Competitive Set', 'Photos & Floor Plans', 'Confidentiality Notice'],
    estimatedPages: '20-35',
  },
  {
    id: 'bov_report',
    label: 'BOV Report',
    icon: '📊',
    description: 'Broker Opinion of Value with income approach, comps, and replacement cost analysis.',
    sections: ['Property Summary', 'Income Approach', 'Sales Comparables', 'Replacement Cost', 'Value Reconciliation', 'Market Conditions', 'Assumptions & Limitations'],
    estimatedPages: '8-12',
  },
  {
    id: 'pitch_deck',
    label: 'Pitch Deck',
    icon: '🎯',
    description: 'Investment pitch for buyers/investors with key highlights and return projections.',
    sections: ['Opportunity Overview', 'Location & Market', 'Financial Performance', 'Value-Add Strategy', 'Return Projections', 'Deal Structure', 'About Besen Advisory'],
    estimatedPages: '12-18',
  },
  {
    id: 'market_survey',
    label: 'Market Survey',
    icon: '📈',
    description: 'Competitive market analysis with STR data, supply/demand, and trend analysis.',
    sections: ['Market Overview', 'Supply Analysis', 'Demand Drivers', 'Competitive Set', 'Performance Benchmarks', 'Pipeline & New Supply', 'Forecast'],
    estimatedPages: '10-15',
  },
  {
    id: 'deal_summary',
    label: 'Deal Summary (1-Pager)',
    icon: '📄',
    description: 'Executive summary for internal use or quick buyer distribution.',
    sections: ['Property Overview', 'Key Metrics', 'Investment Thesis', 'Financial Snapshot'],
    estimatedPages: '1-2',
  },
  {
    id: 'closing_memo',
    label: 'Closing Memo',
    icon: '🏁',
    description: 'Post-close summary with transaction details, timeline, and lessons learned.',
    sections: ['Transaction Summary', 'Key Terms', 'Timeline', 'Parties Involved', 'Commission Summary'],
    estimatedPages: '3-5',
  },
]

export function ReportGenTab() {
  const { deals } = useAppStore()
  const [selectedReport, setSelectedReport] = useState<string | null>(null)
  const [selectedDeal, setSelectedDeal] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [enabledSections, setEnabledSections] = useState<Record<string, boolean>>({})
  const [branding, setBranding] = useState({
    firmName: 'Besen Hotel Advisory Group',
    preparedBy: 'Anudeep Gosal, Senior Director',
    confidential: true,
    includeDisclaimer: true,
    colorScheme: 'dark',
  })

  const report = REPORT_TYPES.find(r => r.id === selectedReport)
  const deal = deals.find(d => d.id === selectedDeal)

  function toggleSection(section: string) {
    setEnabledSections(prev => ({ ...prev, [section]: prev[section] === false ? true : false }))
  }

  function isSectionEnabled(section: string) {
    return enabledSections[section] !== false
  }

  function handleGenerate() {
    setGenerating(true)
    // Simulate generation
    setTimeout(() => setGenerating(false), 2500)
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Report type selector */}
      <div className="w-56 overflow-auto border-r border-border bg-bg-sidebar p-3">
        <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
          Report Type
        </div>
        {REPORT_TYPES.map(r => (
          <button
            key={r.id}
            onClick={() => {
              setSelectedReport(r.id)
              setEnabledSections({})
            }}
            className={`mb-1 flex w-full items-center gap-2 rounded px-2 py-2 text-left transition ${
              selectedReport === r.id
                ? 'border border-border-light bg-bg-tertiary'
                : 'border border-transparent hover:bg-bg-tertiary'
            }`}
          >
            <span className="text-base">{r.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="text-2xs font-medium text-text-secondary">{r.label}</div>
              <div className="text-3xs text-text-invisible">{r.estimatedPages} pages</div>
            </div>
            <ChevronRight size={10} className="text-text-invisible" />
          </button>
        ))}

        {/* Deal selector */}
        {selectedReport && (
          <>
            <div className="mb-2 mt-4 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
              For Deal
            </div>
            {deals.map(d => (
              <button
                key={d.id}
                onClick={() => setSelectedDeal(d.id)}
                className={`mb-0.5 flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition ${
                  selectedDeal === d.id
                    ? 'border border-copper/25 bg-copper/8'
                    : 'border border-transparent hover:bg-bg-tertiary'
                }`}
              >
                <span className="text-2xs text-text-secondary">{d.name}</span>
              </button>
            ))}
          </>
        )}
      </div>

      {/* Configuration */}
      <div className="flex flex-1 flex-col overflow-auto">
        {!report ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mb-2 text-2xl opacity-10">📄</div>
              <div className="text-2xs text-text-invisible">Select a report type to configure</div>
            </div>
          </div>
        ) : (
          <>
            <div className="border-b border-border bg-bg-secondary p-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{report.icon}</span>
                <div>
                  <h2 className="text-sm font-semibold text-text-secondary">{report.label}</h2>
                  <div className="text-2xs text-text-ghost">{report.description}</div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4">
              <div className="grid gap-4" style={{ gridTemplateColumns: '2fr 1fr' }}>
                {/* Sections */}
                <div>
                  <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
                    Sections ({report.sections.filter(s => isSectionEnabled(s)).length}/{report.sections.length})
                  </div>
                  {report.sections.map((section, i) => {
                    const enabled = isSectionEnabled(section)
                    return (
                      <div
                        key={i}
                        className={`mb-1 flex items-center gap-3 rounded-md border px-3 py-2.5 transition ${
                          enabled
                            ? 'border-border bg-bg-secondary'
                            : 'border-border/30 bg-bg-primary opacity-40'
                        }`}
                      >
                        <button
                          onClick={() => toggleSection(section)}
                          className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border"
                          style={{
                            borderColor: enabled ? '#5A9E68' : '#2a3040',
                            background: enabled ? '#5A9E68' : 'transparent',
                          }}
                        >
                          {enabled && <span className="text-[8px] text-white">✓</span>}
                        </button>
                        <span className="font-mono text-3xs text-text-invisible">{String(i + 1).padStart(2, '0')}</span>
                        <span className="flex-1 text-2xs text-text-secondary">{section}</span>
                      </div>
                    )
                  })}

                  {/* Deal data preview */}
                  {deal && (
                    <div className="mt-4 rounded-md border border-border bg-bg-secondary p-3">
                      <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
                        Data Source: {deal.name}
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-2xs">
                        <div>
                          <span className="text-text-invisible">Price</span>
                          <div className="font-mono text-text-dim">
                            {deal.sale_price ? formatDollars(deal.sale_price / 100) : '—'}
                          </div>
                        </div>
                        <div>
                          <span className="text-text-invisible">GCI</span>
                          <div className="font-mono text-copper">
                            {deal.gross_gci ? formatDollars(deal.gross_gci / 100) : '—'}
                          </div>
                        </div>
                        <div>
                          <span className="text-text-invisible">Stage</span>
                          <div className="text-text-dim">{deal.stage_name}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Branding / Settings */}
                <div className="space-y-3">
                  <div className="rounded-md border border-border bg-bg-secondary p-3">
                    <div className="mb-2 flex items-center gap-1 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
                      <Settings size={10} /> Branding
                    </div>
                    <div className="mb-2">
                      <label className="text-3xs text-text-invisible">Firm Name</label>
                      <input
                        value={branding.firmName}
                        onChange={e => setBranding(p => ({ ...p, firmName: e.target.value }))}
                        className="mt-0.5 w-full rounded border border-border bg-bg-primary px-2 py-1.5 text-2xs text-text-dim outline-none focus:border-copper"
                      />
                    </div>
                    <div className="mb-2">
                      <label className="text-3xs text-text-invisible">Prepared By</label>
                      <input
                        value={branding.preparedBy}
                        onChange={e => setBranding(p => ({ ...p, preparedBy: e.target.value }))}
                        className="mt-0.5 w-full rounded border border-border bg-bg-primary px-2 py-1.5 text-2xs text-text-dim outline-none focus:border-copper"
                      />
                    </div>
                    {[
                      { key: 'confidential', label: 'Confidentiality Notice' },
                      { key: 'includeDisclaimer', label: 'Legal Disclaimer' },
                    ].map(opt => (
                      <label key={opt.key} className="mb-1 flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={branding[opt.key as keyof typeof branding] as boolean}
                          onChange={() => setBranding(p => ({ ...p, [opt.key]: !p[opt.key as keyof typeof p] }))}
                          className="rounded"
                        />
                        <span className="text-2xs text-text-ghost">{opt.label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="rounded-md border border-border bg-bg-secondary p-3">
                    <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
                      Output
                    </div>
                    <div className="mb-2 text-2xs text-text-ghost">
                      Est. {report.estimatedPages} pages · PDF format
                    </div>
                    <div className="text-3xs text-text-invisible">
                      Branded with firm logo, colors, and contact info.
                      Generated from deal data + templates.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Generate bar */}
            <div className="flex items-center gap-3 border-t border-border bg-bg-secondary px-4 py-3">
              <button
                onClick={handleGenerate}
                disabled={generating || !selectedDeal}
                className="flex items-center gap-2 rounded bg-gradient-to-r from-copper to-[#a06838] px-4 py-2 text-2xs font-semibold text-white transition hover:opacity-90 disabled:opacity-40"
              >
                {generating ? (
                  <>
                    <Loader2 size={12} className="animate-spin" /> Generating...
                  </>
                ) : (
                  <>
                    <FileText size={12} /> Generate Report
                  </>
                )}
              </button>
              <button className="flex items-center gap-1 rounded border border-border px-3 py-2 text-2xs text-text-ghost transition hover:text-text-dim">
                <Eye size={11} /> Preview
              </button>
              <button className="flex items-center gap-1 rounded border border-border px-3 py-2 text-2xs text-text-ghost transition hover:text-text-dim">
                <Download size={11} /> Export PDF
              </button>
              {!selectedDeal && (
                <span className="text-3xs text-warning">← Select a deal first</span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
