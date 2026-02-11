'use client'

import { useAppStore } from '@/lib/store'
import {
  formatDollars,
  MONTHS,
  getCategoryById,
  DEFAULT_PIPELINE_STAGES,
} from '@/lib/utils'

export function DashboardTab() {
  const { tasks, dumps, deals } = useAppStore()

  // ─── KPIs ───
  const activeTasks = tasks.filter((t) => !t.is_completed).length
  const doneTasks = tasks.filter((t) => t.is_completed).length
  const unprocessedDumps = dumps.filter((d) => !d.sent_to_tasks).length

  const closedDeals = deals.filter((d) => d.status === 'closed')
  const activeDeals = deals.filter((d) => d.status === 'active')

  const closedGCI = closedDeals.reduce((s, d) => s + (d.gross_gci || 0), 0) / 100
  const closedNet = closedDeals.reduce((s, d) => s + (d.net_gci || 0), 0) / 100
  const weightedGCI = activeDeals.reduce(
    (s, d) => s + ((d.gross_gci || 0) * d.probability) / 100 / 100,
    0,
  )
  const weightedNet = activeDeals.reduce(
    (s, d) => s + ((d.net_gci || 0) * d.probability) / 100 / 100,
    0,
  )
  const pipelineValue = activeDeals.reduce((s, d) => s + (d.sale_price || 0), 0) / 100
  const projectedNet = closedNet + weightedNet

  const kpis = [
    { label: 'Closed GCI', value: formatDollars(closedGCI), color: '#5A9E68', sub: `Net: ${formatDollars(closedNet)}` },
    { label: 'Weighted Pipeline', value: formatDollars(weightedGCI), color: '#C17F4E', sub: `${activeDeals.length} deals` },
    { label: 'Projected Net', value: formatDollars(projectedNet), color: '#6B9FC4', sub: 'After split' },
    { label: 'Pipeline Value', value: formatDollars(pipelineValue), color: '#8F84B8', sub: `Tax ~${formatDollars(projectedNet * 0.42)}` },
  ]

  // ─── Activity metrics ───
  const activityMetrics = [
    { label: 'Unprocessed', value: unprocessedDumps, color: unprocessedDumps > 0 ? '#E8A838' : '#5A9E68' },
    { label: 'Active tasks', value: activeTasks, color: '#C17F4E' },
    { label: 'Done today', value: doneTasks, color: '#5A9E68' },
  ]

  // ─── Pipeline by stage ───
  const stageData = DEFAULT_PIPELINE_STAGES.map((stage) => ({
    ...stage,
    count: deals.filter(
      (d) => d.stage_name === stage.name || d.stage_order === stage.order,
    ).length,
  }))

  // ─── Monthly forecast ───
  const monthlyGCI = MONTHS.map((m, i) => {
    const monthDeals = deals.filter((d) => {
      if (!d.est_close_date) return false
      return new Date(d.est_close_date).getMonth() === i
    })
    const closed = monthDeals
      .filter((d) => d.status === 'closed')
      .reduce((s, d) => s + (d.net_gci || 0) / 100, 0)
    const projected = monthDeals
      .filter((d) => d.status === 'active')
      .reduce((s, d) => s + ((d.net_gci || 0) * d.probability) / 100 / 100, 0)
    return { month: m, closed, projected }
  })
  const maxGCI = Math.max(...monthlyGCI.map((m) => m.closed + m.projected), 1)

  return (
    <div className="flex-1 overflow-auto p-4">
      {/* KPI Cards */}
      <div className="mb-3 grid grid-cols-4 gap-2">
        {kpis.map((kpi, i) => (
          <div
            key={i}
            className="rounded-md border border-border bg-bg-secondary p-2.5"
            style={{ borderTopColor: kpi.color, borderTopWidth: 2 }}
          >
            <div className="text-[7px] uppercase tracking-wider text-text-ghost">
              {kpi.label}
            </div>
            <div className="mt-0.5 font-mono text-lg font-bold text-text-primary">
              {kpi.value}
            </div>
            <div className="mt-0.5 text-[7px] text-text-invisible">
              {kpi.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Three Column Grid */}
      <div className="grid grid-cols-3 gap-2">
        {/* Activity */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            Activity
          </div>
          {activityMetrics.map((m, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b border-border py-1 last:border-0"
            >
              <span className="text-2xs text-text-ghost">{m.label}</span>
              <span
                className="font-mono text-2xs font-semibold"
                style={{ color: m.color }}
              >
                {m.value}
              </span>
            </div>
          ))}

          {/* Recent tasks */}
          <div className="mt-3 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            Recent Tasks
          </div>
          {tasks
            .filter((t) => !t.is_completed)
            .slice(0, 5)
            .map((t) => {
              const cat = getCategoryById(t.category)
              return (
                <div
                  key={t.id}
                  className="flex items-center gap-1.5 border-b border-border/50 py-1"
                >
                  <span className="text-2xs">{cat.icon}</span>
                  <span className="flex-1 truncate text-2xs text-text-dim">
                    {t.title}
                  </span>
                </div>
              )
            })}
          {tasks.filter((t) => !t.is_completed).length === 0 && (
            <div className="py-2 text-center text-2xs text-text-invisible">
              No active tasks
            </div>
          )}
        </div>

        {/* Pipeline */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            Pipeline
          </div>
          {stageData
            .filter((s) => s.name !== 'Closed / Won')
            .map((stage) => (
              <div
                key={stage.name}
                className="flex items-center gap-1.5 border-b border-border/30 py-1"
              >
                <div
                  className="h-1 w-1 rounded-full"
                  style={{ background: stage.color }}
                />
                <span className="flex-1 text-2xs text-text-ghost">
                  {stage.name}
                </span>
                <span
                  className="font-mono text-2xs"
                  style={{
                    color: stage.count > 0 ? '#c8ccd4' : '#1e2530',
                  }}
                >
                  {stage.count}
                </span>
              </div>
            ))}
        </div>

        {/* Monthly Forecast */}
        <div className="rounded-md border border-border bg-bg-secondary p-3">
          <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            Monthly Forecast
          </div>
          {monthlyGCI.map((m) => {
            const total = m.closed + m.projected
            const width = maxGCI > 0 ? (total / maxGCI) * 100 : 0
            return (
              <div key={m.month} className="mb-0.5 flex items-center gap-1">
                <span className="w-4 font-mono text-[6px] text-text-invisible">
                  {m.month}
                </span>
                <div className="flex-1 overflow-hidden rounded-sm bg-bg-primary" style={{ height: 6 }}>
                  <div className="flex h-full">
                    {m.closed > 0 && (
                      <div
                        className="h-full rounded-l-sm"
                        style={{
                          width: `${(m.closed / maxGCI) * 100}%`,
                          background: '#5A9E68',
                        }}
                      />
                    )}
                    {m.projected > 0 && (
                      <div
                        className="h-full"
                        style={{
                          width: `${(m.projected / maxGCI) * 100}%`,
                          background: '#C17F4E60',
                        }}
                      />
                    )}
                  </div>
                </div>
                <span
                  className="w-7 text-right font-mono text-[6px]"
                  style={{ color: total > 0 ? '#5a6170' : '#0e1117' }}
                >
                  {total > 0 ? formatDollars(total) : '—'}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
