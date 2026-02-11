'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { getCategoryById, TASK_CATEGORIES, formatRelativeDate } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { Check, Clock, AlertCircle } from 'lucide-react'

type FilterMode = 'all' | 'active' | 'dormant' | string

export function TasksTab() {
  const { tasks, toggleTask } = useAppStore()
  const [filter, setFilter] = useState<FilterMode>('active')
  const supabase = createClient()

  async function handleToggle(id: string) {
    const task = tasks.find((t) => t.id === id)
    if (!task) return

    toggleTask(id)

    // Persist to DB
    await supabase
      .from('tasks')
      .update({
        is_completed: !task.is_completed,
        completed_at: !task.is_completed ? new Date().toISOString() : null,
      })
      .eq('id', id)
  }

  // ─── Filtered tasks ───
  const activeTasks = tasks.filter((t) => !t.is_completed && !t.is_dormant)
  const dormantTasks = tasks.filter((t) => t.is_dormant && !t.is_completed)
  const completedTasks = tasks.filter((t) => t.is_completed)

  let displayed: typeof tasks = []
  if (filter === 'active') displayed = activeTasks
  else if (filter === 'dormant') displayed = dormantTasks
  else if (filter === 'all') displayed = tasks.filter((t) => !t.is_completed)
  else displayed = activeTasks.filter((t) => t.category === filter)

  // ─── Category counts ───
  const catCounts = TASK_CATEGORIES.map((cat) => ({
    ...cat,
    count: activeTasks.filter((t) => t.category === cat.id).length,
  })).filter((c) => c.count > 0)

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Sidebar filters */}
      <div className="w-44 border-r border-border bg-bg-sidebar overflow-auto p-2">
        <div className="text-[7px] font-semibold uppercase tracking-wider text-text-invisible mb-2 px-1">
          Filter
        </div>
        {[
          { id: 'active', label: 'Active', count: activeTasks.length, color: '#C17F4E' },
          { id: 'dormant', label: 'Dormant Queue', count: dormantTasks.length, color: '#E8A838' },
          { id: 'all', label: 'All Open', count: activeTasks.length + dormantTasks.length, color: '#5a6170' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`flex w-full items-center gap-2 rounded px-2 py-1 text-2xs transition ${
              filter === f.id
                ? 'border border-border-light bg-bg-tertiary text-text-primary'
                : 'border border-transparent text-text-ghost hover:text-text-dim'
            }`}
          >
            <span className="flex-1 text-left">{f.label}</span>
            <span
              className="font-mono text-3xs"
              style={{ color: f.count > 0 ? f.color : '#1e2530' }}
            >
              {f.count}
            </span>
          </button>
        ))}

        {catCounts.length > 0 && (
          <>
            <div className="text-[7px] font-semibold uppercase tracking-wider text-text-invisible mb-1 mt-3 px-1">
              By Category
            </div>
            {catCounts.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilter(cat.id)}
                className={`flex w-full items-center gap-2 rounded px-2 py-1 text-2xs transition ${
                  filter === cat.id
                    ? 'border border-border-light bg-bg-tertiary text-text-primary'
                    : 'border border-transparent text-text-ghost hover:text-text-dim'
                }`}
              >
                <span>{cat.icon}</span>
                <span className="flex-1 text-left">{cat.label}</span>
                <span className="font-mono text-3xs" style={{ color: cat.color }}>
                  {cat.count}
                </span>
              </button>
            ))}
          </>
        )}

        {completedTasks.length > 0 && (
          <div className="mt-4 px-1 text-3xs text-text-invisible">
            ✓ {completedTasks.length} completed
          </div>
        )}
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-auto p-4">
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="text-2xl opacity-10 mb-2">📥</div>
            <div className="text-2xs text-text-invisible">
              {filter === 'dormant'
                ? 'No dormant follow-ups. They surface automatically when due.'
                : 'No tasks. Use Brain Dump to capture thoughts.'}
            </div>
          </div>
        ) : (
          <div className="max-w-2xl space-y-0.5">
            {displayed.map((task) => {
              const cat = getCategoryById(task.category)
              const isUrgent = task.priority === 'urgent' || task.priority === 'high'
              return (
                <div
                  key={task.id}
                  className="group flex items-center gap-2 rounded-md border border-border bg-bg-secondary px-3 py-2 transition hover:border-border-light"
                  style={{ borderLeftColor: cat.color, borderLeftWidth: 3 }}
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => handleToggle(task.id)}
                    className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border transition"
                    style={{
                      borderColor: `${cat.color}40`,
                      background: task.is_completed ? `${cat.color}30` : 'transparent',
                    }}
                  >
                    {task.is_completed && (
                      <Check size={10} style={{ color: cat.color }} />
                    )}
                  </button>

                  {/* Icon */}
                  <span className="text-2xs">{cat.icon}</span>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div
                      className={`text-2xs leading-relaxed ${
                        task.is_completed
                          ? 'text-text-ghost line-through'
                          : 'text-text-secondary'
                      }`}
                    >
                      {task.title}
                    </div>
                    {task.description && (
                      <div className="mt-0.5 text-3xs text-text-invisible">
                        {task.description}
                      </div>
                    )}
                  </div>

                  {/* Meta */}
                  <div className="flex items-center gap-2">
                    {task.is_dormant && (
                      <span className="flex items-center gap-0.5 text-3xs text-warning">
                        <Clock size={9} /> Dormant
                      </span>
                    )}
                    {isUrgent && (
                      <AlertCircle size={11} className="text-danger" />
                    )}
                    {task.due_date && (
                      <span className="font-mono text-3xs text-text-invisible">
                        {formatRelativeDate(task.due_date)}
                      </span>
                    )}
                    <span className="text-3xs" style={{ color: cat.color }}>
                      {cat.label}
                    </span>
                    {task.estimated_minutes && (
                      <span className="font-mono text-3xs text-text-invisible">
                        {task.estimated_minutes}m
                      </span>
                    )}
                  </div>
                </div>
              )
            })}

            {/* Completed section */}
            {filter === 'active' && completedTasks.length > 0 && (
              <>
                <div className="mt-4 mb-1 text-[7px] uppercase tracking-wider text-text-invisible">
                  Done ({completedTasks.length})
                </div>
                {completedTasks.slice(0, 10).map((task) => {
                  const cat = getCategoryById(task.category)
                  return (
                    <div
                      key={task.id}
                      className="flex items-center gap-2 rounded px-2 py-1 opacity-20"
                    >
                      <button
                        onClick={() => handleToggle(task.id)}
                        className="flex h-3 w-3 items-center justify-center rounded"
                        style={{ background: `${cat.color}30` }}
                      >
                        <Check size={8} style={{ color: cat.color }} />
                      </button>
                      <span className="text-2xs text-text-ghost line-through">
                        {task.title}
                      </span>
                    </div>
                  )
                })}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
