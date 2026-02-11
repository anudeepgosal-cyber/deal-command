import { create } from 'zustand'

// ─── Types (aligned with schema.sql) ───
export interface BrainDump {
  id: string
  user_id: string
  content: string
  category: string
  sent_to_tasks: boolean
  task_id: string | null
  created_at: string
}

export interface Task {
  id: string
  user_id: string
  title: string
  description: string | null
  category: string
  priority: string
  estimated_minutes: number | null
  due_date: string | null
  is_completed: boolean
  completed_at: string | null
  deal_id: string | null
  contact_id: string | null
  property_id: string | null
  brain_dump_id: string | null
  is_dormant: boolean
  dormant_until: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export interface Deal {
  id: string
  user_id: string
  name: string
  property_id: string | null
  deal_type: string
  status: string
  stage_name: string
  stage_order: number
  stage_color: string
  probability: number
  asking_price: number | null
  sale_price: number | null
  fee_type: string
  fee_value: number | null
  split_percent: number | null
  gross_gci: number | null
  net_gci: number | null
  est_close_date: string | null
  actual_close_date: string | null
  notes: string | null
  created_at: string
}

export interface Expense {
  id: string
  user_id: string
  date: string
  description: string
  amount: number // cents
  category: string
  vendor: string | null
  is_deductible: boolean
  deal_id: string | null
  created_at: string
}

// ─── Store ───
interface AppStore {
  // Brain Dump
  dumps: BrainDump[]
  setDumps: (dumps: BrainDump[]) => void
  addDump: (dump: BrainDump) => void
  markDumpSent: (id: string, taskId: string) => void

  // Tasks
  tasks: Task[]
  setTasks: (tasks: Task[]) => void
  addTask: (task: Task) => void
  toggleTask: (id: string) => void
  updateTask: (id: string, updates: Partial<Task>) => void

  // Deals
  deals: Deal[]
  setDeals: (deals: Deal[]) => void

  // Expenses
  expenses: Expense[]
  setExpenses: (expenses: Expense[]) => void
  addExpense: (expense: Expense) => void

  // Loading
  isLoading: boolean
  setLoading: (loading: boolean) => void
}

export const useAppStore = create<AppStore>((set) => ({
  // Brain Dump
  dumps: [],
  setDumps: (dumps) => set({ dumps }),
  addDump: (dump) => set((s) => ({ dumps: [...s.dumps, dump] })),
  markDumpSent: (id, taskId) =>
    set((s) => ({
      dumps: s.dumps.map((d) =>
        d.id === id ? { ...d, sent_to_tasks: true, task_id: taskId } : d,
      ),
    })),

  // Tasks
  tasks: [],
  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((s) => ({ tasks: [task, ...s.tasks] })),
  toggleTask: (id) =>
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === id
          ? { ...t, is_completed: !t.is_completed, completed_at: !t.is_completed ? new Date().toISOString() : null }
          : t,
      ),
    })),
  updateTask: (id, updates) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),

  // Deals
  deals: [],
  setDeals: (deals) => set({ deals }),

  // Expenses
  expenses: [],
  setExpenses: (expenses) => set({ expenses }),
  addExpense: (expense) => set((s) => ({ expenses: [expense, ...s.expenses] })),

  // Loading
  isLoading: true,
  setLoading: (isLoading) => set({ isLoading }),
}))
