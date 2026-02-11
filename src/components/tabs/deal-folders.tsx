'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { FolderOpen, FileText, ChevronRight, ChevronDown, Upload, Plus, ExternalLink } from 'lucide-react'

const FOLDER_STRUCTURE = [
  { id: 'correspondence', label: 'Correspondence', icon: '📧', files: ['Client emails', 'Attorney correspondence', 'Lender communications'] },
  { id: 'financials', label: 'Financials', icon: '📊', files: ['P&L (T-12)', 'STR Report', 'Tax Returns', 'Proforma'] },
  { id: 'legal', label: 'Legal', icon: '⚖️', files: ['Fee Agreement', 'NDA', 'LOI', 'PSA', 'Title Report'] },
  { id: 'marketing', label: 'Marketing', icon: '📋', files: ['OM', 'BOV', 'Flyer', 'Photo Package'] },
  { id: 'due_diligence', label: 'Due Diligence', icon: '🔍', files: ['PIP', 'Franchise Agreement', 'Survey', 'Environmental', 'Appraisal'] },
  { id: 'closing', label: 'Closing', icon: '🏁', files: ['Settlement Statement', 'Transfer Docs', 'Commission Invoice'] },
]

export function DealFoldersTab() {
  const { deals } = useAppStore()
  const [selectedDeal, setSelectedDeal] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ correspondence: true, financials: true })

  const activeDeals = deals.filter(d => d.status !== 'closed')
  const closedDeals = deals.filter(d => d.status === 'closed')

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Deal selector */}
      <div className="w-52 overflow-auto border-r border-border bg-bg-sidebar p-3">
        <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
          Active Deals
        </div>
        {activeDeals.map(d => (
          <button
            key={d.id}
            onClick={() => setSelectedDeal(d.id)}
            className={`mb-1 flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition ${
              selectedDeal === d.id
                ? 'border border-border-light bg-bg-tertiary'
                : 'border border-transparent hover:bg-bg-tertiary'
            }`}
          >
            <FolderOpen size={12} className={selectedDeal === d.id ? 'text-copper' : 'text-text-ghost'} />
            <div className="flex-1 min-w-0">
              <div className="truncate text-2xs font-medium text-text-secondary">{d.name}</div>
              <div className="text-3xs text-text-ghost">{d.stage_name}</div>
            </div>
          </button>
        ))}

        {closedDeals.length > 0 && (
          <>
            <div className="mb-2 mt-4 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
              Closed
            </div>
            {closedDeals.map(d => (
              <button
                key={d.id}
                onClick={() => setSelectedDeal(d.id)}
                className={`mb-1 flex w-full items-center gap-2 rounded px-2 py-1.5 text-left opacity-50 transition ${
                  selectedDeal === d.id
                    ? 'border border-border-light bg-bg-tertiary opacity-100'
                    : 'border border-transparent hover:bg-bg-tertiary hover:opacity-75'
                }`}
              >
                <FolderOpen size={12} className="text-text-ghost" />
                <span className="truncate text-2xs text-text-ghost">{d.name}</span>
              </button>
            ))}
          </>
        )}
      </div>

      {/* Folder view */}
      <div className="flex-1 overflow-auto p-4">
        {!selectedDeal ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mb-2 text-2xl opacity-10">📁</div>
              <div className="text-2xs text-text-invisible">Select a deal to view folders</div>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-text-secondary">
                {deals.find(d => d.id === selectedDeal)?.name}
              </h2>
              <div className="flex gap-2">
                <button className="flex items-center gap-1 rounded border border-border px-2 py-1 text-3xs text-text-ghost transition hover:text-text-dim">
                  <ExternalLink size={10} /> Open in Drive
                </button>
                <button className="flex items-center gap-1 rounded border border-copper/20 bg-copper/10 px-2 py-1 text-3xs font-semibold text-copper transition hover:bg-copper/20">
                  <Upload size={10} /> Upload File
                </button>
              </div>
            </div>

            <div className="grid gap-2">
              {FOLDER_STRUCTURE.map(folder => {
                const isOpen = expanded[folder.id]
                return (
                  <div key={folder.id} className="rounded-md border border-border bg-bg-secondary">
                    <button
                      onClick={() => setExpanded(p => ({ ...p, [folder.id]: !p[folder.id] }))}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left transition hover:bg-bg-tertiary"
                    >
                      {isOpen ? <ChevronDown size={12} className="text-text-ghost" /> : <ChevronRight size={12} className="text-text-ghost" />}
                      <span className="text-base">{folder.icon}</span>
                      <span className="flex-1 text-2xs font-semibold text-text-secondary">{folder.label}</span>
                      <span className="font-mono text-3xs text-text-invisible">{folder.files.length} items</span>
                    </button>
                    {isOpen && (
                      <div className="border-t border-border/50 px-3 py-1.5">
                        {folder.files.map((file, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-2 rounded px-2 py-1.5 transition hover:bg-bg-primary"
                          >
                            <FileText size={11} className="text-text-invisible" />
                            <span className="flex-1 text-2xs text-text-ghost">{file}</span>
                            <span className="rounded bg-bg-primary px-1.5 py-0.5 text-3xs text-text-invisible">
                              Empty
                            </span>
                          </div>
                        ))}
                        <button className="mt-1 flex items-center gap-1 rounded px-2 py-1 text-3xs text-copper transition hover:bg-copper/8">
                          <Plus size={9} /> Add file
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
