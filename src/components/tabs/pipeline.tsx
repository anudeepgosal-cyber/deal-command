'use client'

import { useAppStore } from '@/lib/store'
import { DEFAULT_PIPELINE_STAGES, formatDollars } from '@/lib/utils'

export function PipelineTab() {
  const { deals } = useAppStore()

  return (
    <div className="flex flex-1 overflow-auto p-3">
      <div className="flex gap-2" style={{ minWidth: 'max-content' }}>
        {DEFAULT_PIPELINE_STAGES.map((stage) => {
          const stageDeals = deals.filter(
            (d) =>
              d.stage_name === stage.name ||
              d.stage_order === stage.order,
          )
          const totalGCI = stageDeals.reduce(
            (s, d) => s + (d.gross_gci || 0) / 100,
            0,
          )

          return (
            <div
              key={stage.name}
              className="flex w-32 flex-col rounded-md border border-border bg-bg-secondary"
              style={{ borderTopColor: stage.color, borderTopWidth: 2 }}
            >
              {/* Stage header */}
              <div className="flex items-center justify-between border-b border-border px-2 py-1.5">
                <span
                  className="text-2xs font-semibold"
                  style={{ color: stage.color }}
                >
                  {stage.name}
                </span>
                <span className="font-mono text-3xs text-text-invisible">
                  {stageDeals.length}
                </span>
              </div>

              {/* Total GCI */}
              {totalGCI > 0 && (
                <div className="border-b border-border/30 px-2 py-1 text-right font-mono text-3xs text-copper">
                  {formatDollars(totalGCI)}
                </div>
              )}

              {/* Deal cards */}
              <div className="flex-1 p-1">
                {stageDeals.length === 0 ? (
                  <div className="py-3 text-center text-3xs text-text-invisible">
                    —
                  </div>
                ) : (
                  stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="mb-1 cursor-pointer rounded border border-border bg-bg-primary p-1.5 transition hover:border-border-light"
                    >
                      <div className="text-2xs font-medium text-text-secondary">
                        {deal.name}
                      </div>
                      <div className="mt-0.5 flex items-center justify-between">
                        <span className="font-mono text-3xs text-text-ghost">
                          {deal.sale_price
                            ? formatDollars(deal.sale_price / 100)
                            : '—'}
                        </span>
                        <span className="font-mono text-3xs text-copper">
                          {deal.gross_gci
                            ? formatDollars(deal.gross_gci / 100)
                            : '—'}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between text-3xs">
                        <span className="text-text-invisible">
                          {deal.probability}%
                        </span>
                        {deal.est_close_date && (
                          <span className="text-text-invisible">
                            {new Date(deal.est_close_date).toLocaleDateString(
                              'en-US',
                              { month: 'short' },
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
