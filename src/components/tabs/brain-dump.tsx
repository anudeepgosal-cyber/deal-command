'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, ArrowRight } from 'lucide-react'
import { useAppStore, type BrainDump, type Task } from '@/lib/store'
import { detectCategory, getCategoryById } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'

export function BrainDumpTab() {
  const { dumps, addDump, markDumpSent, addTask } = useAppStore()
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [dumps])

  async function handleSubmit() {
    if (!input.trim()) return

    const cat = detectCategory(input)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Insert into DB
    const { data, error } = await supabase
      .from('brain_dumps')
      .insert({
        user_id: user.id,
        content: input.trim(),
        category: cat.id,
      })
      .select()
      .single()

    if (error) {
      console.error('Failed to save brain dump:', error)
      return
    }

    addDump(data as BrainDump)
    setInput('')
  }

  async function handleSendToTask(dump: BrainDump) {
    if (dump.sent_to_tasks) return

    const cat = detectCategory(dump.content)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Create task
    const { data: task, error: taskErr } = await supabase
      .from('tasks')
      .insert({
        user_id: user.id,
        title: dump.content,
        category: cat.id,
        priority: 'medium',
        estimated_minutes: cat.defaultMinutes,
        brain_dump_id: dump.id,
        is_completed: false,
        is_dormant: false,
        sort_order: 0,
      })
      .select()
      .single()

    if (taskErr || !task) {
      console.error('Failed to create task:', taskErr)
      return
    }

    // Update dump
    await supabase
      .from('brain_dumps')
      .update({ sent_to_tasks: true, task_id: task.id })
      .eq('id', dump.id)

    markDumpSent(dump.id, task.id)
    addTask(task as Task)
  }

  async function handleSendAll() {
    const unsent = dumps.filter((d) => !d.sent_to_tasks)
    for (const dump of unsent) {
      await handleSendToTask(dump)
    }
  }

  const unsentCount = dumps.filter((d) => !d.sent_to_tasks).length

  return (
    <div className="flex flex-1 flex-col">
      {/* Messages area */}
      <div className="flex-1 overflow-auto px-5 py-3">
        <div className="mx-auto max-w-xl">
          {/* Header */}
          <div className="mb-4 border-b border-border pb-4 text-center">
            <div className="mb-1 text-lg">🧠</div>
            <div className="text-2xs text-text-ghost">
              Get it out of your head → Tasks → Calendar
            </div>
          </div>

          {/* Dumps */}
          {dumps.map((d) => {
            const cat = getCategoryById(d.category || 'admin')
            const time = new Date(d.created_at).toLocaleTimeString([], {
              hour: 'numeric',
              minute: '2-digit',
            })
            return (
              <div key={d.id} className="mb-1 flex gap-2">
                <div
                  className={`flex-1 rounded-md border px-3 py-2 ${
                    d.sent_to_tasks
                      ? 'border-border/30 bg-bg-primary opacity-30'
                      : 'border-border-light bg-bg-tertiary'
                  }`}
                >
                  <div
                    className={`text-2xs leading-relaxed ${
                      d.sent_to_tasks
                        ? 'text-text-ghost line-through'
                        : 'text-text-secondary'
                    }`}
                  >
                    {d.content}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-mono text-3xs text-text-invisible">
                      {time}
                    </span>
                    <span
                      className="rounded px-1.5 py-0.5 text-3xs"
                      style={{
                        color: cat.color,
                        background: `${cat.color}15`,
                      }}
                    >
                      {cat.icon} {cat.label}
                    </span>
                    {d.sent_to_tasks && (
                      <span className="text-3xs text-success">✓ Tasks</span>
                    )}
                  </div>
                </div>
                {!d.sent_to_tasks && (
                  <button
                    onClick={() => handleSendToTask(d)}
                    className="mt-1 self-start rounded border border-copper/20 bg-copper/10 px-1.5 py-1 text-3xs font-semibold text-copper transition hover:bg-copper/20"
                  >
                    <ArrowRight size={10} />
                  </button>
                )}
              </div>
            )
          })}

          {dumps.length === 0 && (
            <div className="py-12 text-center text-2xs text-text-invisible">
              Type your first thought below. Don't filter — just dump.
            </div>
          )}

          <div ref={endRef} />
        </div>
      </div>

      {/* Input bar */}
      <div className="border-t border-border bg-bg-sidebar px-4 py-2">
        <div className="mx-auto flex max-w-xl gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="What's on your mind?"
            className="flex-1 rounded-md border border-border bg-bg-secondary px-3 py-2 text-2xs text-text-primary placeholder-text-ghost outline-none transition focus:border-copper"
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim()}
            className="rounded-md bg-gradient-to-r from-copper to-copper-dark px-3 py-2 text-white transition hover:opacity-90 disabled:opacity-30"
          >
            <Send size={14} />
          </button>
        </div>
        {unsentCount > 0 && (
          <div className="mx-auto mt-1 max-w-xl text-right">
            <button
              onClick={handleSendAll}
              className="text-3xs font-semibold text-success/70 transition hover:text-success"
            >
              Send all to Tasks ({unsentCount})
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
