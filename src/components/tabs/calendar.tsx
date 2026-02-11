'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { getCategoryById, formatRelativeDate } from '@/lib/utils'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7) // 7am - 8pm

export function CalendarTab() {
  const { tasks } = useAppStore()
  const [date, setDate] = useState(new Date())
  const [showForm, setShowForm] = useState(false)

  const dayLabel = date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
  const isToday =
    new Date().toDateString() === date.toDateString()

  function shiftDay(n: number) {
    const d = new Date(date)
    d.setDate(d.getDate() + n)
    setDate(d)
  }

  // Tasks due today
  const todayStr = date.toISOString().split('T')[0]
  const todayTasks = tasks.filter((t) => {
    if (!t.due_date) return false
    return t.due_date.startsWith(todayStr)
  })
  const unscheduled = tasks.filter(
    (t) => !t.is_completed && !t.due_date,
  )

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Unscheduled sidebar */}
      <div className="w-48 border-r border-border bg-bg-sidebar overflow-auto p-2">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
            Unscheduled
          </span>
          <span className="font-mono text-3xs text-text-ghost">
            {unscheduled.filter((t) => !t.is_completed).length}
          </span>
        </div>
        {unscheduled
          .filter((t) => !t.is_completed)
          .slice(0, 15)
          .map((t) => {
            const cat = getCategoryById(t.category)
            return (
              <div
                key={t.id}
                draggable
                className="mb-1 cursor-grab rounded border border-border bg-bg-secondary px-2 py-1.5 text-2xs text-text-dim transition hover:border-border-light active:cursor-grabbing"
                style={{ borderLeftColor: cat.color, borderLeftWidth: 2 }}
              >
                <div className="flex items-center gap-1">
                  <span className="text-3xs">{cat.icon}</span>
                  <span className="flex-1 truncate">{t.title}</span>
                </div>
                {t.estimated_minutes && (
                  <span className="font-mono text-3xs text-text-invisible">
                    {t.estimated_minutes}m
                  </span>
                )}
              </div>
            )
          })}
        {unscheduled.filter((t) => !t.is_completed).length === 0 && (
          <div className="py-4 text-center text-3xs text-text-invisible">
            All tasks scheduled
          </div>
        )}
      </div>

      {/* Day view */}
      <div className="flex flex-1 flex-col">
        {/* Day header */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-2">
          <button
            onClick={() => shiftDay(-1)}
            className="rounded border border-border p-1 text-text-ghost transition hover:text-text-dim"
          >
            <ChevronLeft size={12} />
          </button>
          <button
            onClick={() => setDate(new Date())}
            className={`rounded px-2 py-0.5 text-2xs font-semibold transition ${
              isToday
                ? 'bg-copper/15 text-copper'
                : 'border border-border text-text-ghost hover:text-text-dim'
            }`}
          >
            Today
          </button>
          <button
            onClick={() => shiftDay(1)}
            className="rounded border border-border p-1 text-text-ghost transition hover:text-text-dim"
          >
            <ChevronRight size={12} />
          </button>
          <span className="text-sm font-semibold text-text-secondary">
            {dayLabel}
          </span>
          <div className="flex-1" />
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1 rounded border border-copper/20 bg-copper/10 px-2 py-1 text-3xs font-semibold text-copper transition hover:bg-copper/20"
          >
            <Plus size={10} /> Block Time
          </button>
        </div>

        {/* Time grid */}
        <div className="flex-1 overflow-auto">
          <div className="relative">
            {HOURS.map((h) => {
              const label =
                h === 12
                  ? '12 PM'
                  : h > 12
                    ? `${h - 12} PM`
                    : `${h} AM`
              const hourTasks = todayTasks.filter((t) => {
                if (!t.due_date) return false
                const d = new Date(t.due_date)
                return d.getHours() === h
              })

              return (
                <div
                  key={h}
                  className="flex border-b border-border/30"
                  style={{ minHeight: 48 }}
                >
                  <div className="w-14 flex-shrink-0 border-r border-border/20 px-2 pt-1">
                    <span className="font-mono text-3xs text-text-invisible">
                      {label}
                    </span>
                  </div>
                  <div className="flex-1 px-2 py-1">
                    {hourTasks.map((t) => {
                      const cat = getCategoryById(t.category)
                      return (
                        <div
                          key={t.id}
                          className="mb-1 rounded px-2 py-1.5 text-2xs"
                          style={{
                            background: `${cat.color}12`,
                            border: `1px solid ${cat.color}25`,
                            color: cat.color,
                          }}
                        >
                          <span className="mr-1">{cat.icon}</span>
                          {t.title}
                          {t.estimated_minutes && (
                            <span className="ml-2 font-mono text-3xs opacity-60">
                              {t.estimated_minutes}m
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}

            {/* Now indicator */}
            {isToday && (
              <div
                className="pointer-events-none absolute left-14 right-0"
                style={{
                  top: `${((new Date().getHours() - 7 + new Date().getMinutes() / 60) / 14) * 100}%`,
                }}
              >
                <div className="flex items-center">
                  <div className="h-2 w-2 rounded-full bg-danger" />
                  <div className="h-px flex-1 bg-danger/40" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
