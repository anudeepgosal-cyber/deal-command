// ═══════════════════════════════════════
// DEAL COMMAND — Data Access Layer
// Aligned with schema.sql column names
// ═══════════════════════════════════════

import { createClient } from '@/lib/supabase/client'

function getSupabase() {
  return createClient()
}

async function getUserId() {
  const sb = getSupabase()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  return user.id
}

// ─── Brain Dumps ───
export const brainDumps = {
  async list() {
    const userId = await getUserId()
    const { data, error } = await getSupabase()
      .from('brain_dumps')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
    if (error) throw error
    return data
  },

  async create(content: string, category: string) {
    const userId = await getUserId()
    const { data, error } = await getSupabase()
      .from('brain_dumps')
      .insert({ user_id: userId, content, category, sent_to_tasks: false })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async markSent(id: string, taskId: string) {
    const { data, error } = await getSupabase()
      .from('brain_dumps')
      .update({ sent_to_tasks: true, task_id: taskId })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },
}

// ─── Tasks ───
export const tasks = {
  async list() {
    const userId = await getUserId()
    const { data, error } = await getSupabase()
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async create(task: {
    title: string
    category: string
    priority?: string
    estimated_minutes?: number
    due_date?: string
    deal_id?: string
    brain_dump_id?: string
  }) {
    const userId = await getUserId()
    const { data, error } = await getSupabase()
      .from('tasks')
      .insert({
        user_id: userId,
        title: task.title,
        category: task.category,
        priority: task.priority || 'medium',
        estimated_minutes: task.estimated_minutes || null,
        due_date: task.due_date || null,
        deal_id: task.deal_id || null,
        brain_dump_id: task.brain_dump_id || null,
        is_completed: false,
        is_dormant: false,
        sort_order: 0,
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async toggleComplete(id: string, isCompleted: boolean) {
    const { data, error } = await getSupabase()
      .from('tasks')
      .update({
        is_completed: !isCompleted,
        completed_at: !isCompleted ? new Date().toISOString() : null,
      })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async makeDormant(id: string, until: string, context?: string) {
    const { data, error } = await getSupabase()
      .from('tasks')
      .update({ is_dormant: true, dormant_until: until })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async remove(id: string) {
    const { error } = await getSupabase().from('tasks').delete().eq('id', id)
    if (error) throw error
  },
}

// ─── Deals ───
export const deals = {
  async list() {
    const userId = await getUserId()
    const { data, error } = await getSupabase()
      .from('deals')
      .select('*')
      .eq('user_id', userId)
      .order('est_close_date', { ascending: true })
    if (error) throw error
    return data
  },

  async update(id: string, updates: Record<string, unknown>) {
    const { data, error } = await getSupabase()
      .from('deals')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },
}

// ─── Expenses ───
export const expenses = {
  async list(year?: number) {
    const userId = await getUserId()
    let query = getSupabase()
      .from('expenses')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
    if (year) {
      query = query.gte('date', `${year}-01-01`).lte('date', `${year}-12-31`)
    }
    const { data, error } = await query
    if (error) throw error
    return data
  },

  async create(expense: {
    date: string
    description: string
    amount: number
    category: string
    vendor?: string
    is_deductible?: boolean
  }) {
    const userId = await getUserId()
    const { data, error } = await getSupabase()
      .from('expenses')
      .insert({
        user_id: userId,
        date: expense.date,
        description: expense.description,
        amount: expense.amount,
        category: expense.category,
        vendor: expense.vendor || null,
        is_deductible: expense.is_deductible ?? true,
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async remove(id: string) {
    const { error } = await getSupabase().from('expenses').delete().eq('id', id)
    if (error) throw error
  },
}

// ─── Tax Payments ───
export const taxPayments = {
  async list(year?: number) {
    const userId = await getUserId()
    let query = getSupabase()
      .from('tax_payments')
      .select('*')
      .eq('user_id', userId)
    if (year) query = query.eq('year', year)
    const { data, error } = await query
    if (error) throw error
    return data
  },

  async create(payment: { quarter: string; year: number; amount: number; payment_date?: string }) {
    const userId = await getUserId()
    const { data, error } = await getSupabase()
      .from('tax_payments')
      .insert({ user_id: userId, ...payment })
      .select()
      .single()
    if (error) throw error
    return data
  },
}

// ─── Canvass ───
export const canvassTheses = {
  async list() {
    const userId = await getUserId()
    const { data, error } = await getSupabase()
      .from('canvass_theses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },
}

export const canvassCalls = {
  async listByThesis(thesisId: string) {
    const { data, error } = await getSupabase()
      .from('canvass_calls')
      .select('*')
      .eq('thesis_id', thesisId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async updateOutcome(id: string, outcome: string, notes?: string) {
    const { data, error } = await getSupabase()
      .from('canvass_calls')
      .update({ outcome, notes, last_contact_date: new Date().toISOString(), call_count: 1 })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },
}

// ─── Contacts ───
export const contacts = {
  async list() {
    const userId = await getUserId()
    const { data, error } = await getSupabase()
      .from('contacts')
      .select('*')
      .eq('user_id', userId)
      .order('first_name')
    if (error) throw error
    return data
  },
}

// ─── Properties ───
export const properties = {
  async list() {
    const userId = await getUserId()
    const { data, error } = await getSupabase()
      .from('properties')
      .select('*')
      .eq('user_id', userId)
      .order('name')
    if (error) throw error
    return data
  },
}

// ─── Activity Logging ───
export async function logActivity(params: {
  action: string
  entity_type?: string
  entity_id?: string
  description?: string
  metadata?: Record<string, unknown>
}) {
  const userId = await getUserId()
  const { error } = await getSupabase()
    .from('activity_log')
    .insert({
      user_id: userId,
      action: params.action,
      entity_type: params.entity_type || null,
      entity_id: params.entity_id || null,
      description: params.description || null,
      metadata: params.metadata || null,
    })
  if (error) console.error('Activity log error:', error)
}
