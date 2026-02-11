'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { brainDumps, tasks, deals, expenses } from '@/lib/dal'

export function useLoadData() {
  const { setDumps, setTasks, setDeals, setExpenses, setLoading } = useAppStore()

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const [dumpData, taskData, dealData, expenseData] = await Promise.allSettled([
          brainDumps.list(),
          tasks.list(),
          deals.list(),
          expenses.list(),
        ])

        if (dumpData.status === 'fulfilled' && dumpData.value) setDumps(dumpData.value)
        if (taskData.status === 'fulfilled' && taskData.value) setTasks(taskData.value)
        if (dealData.status === 'fulfilled' && dealData.value) setDeals(dealData.value)
        if (expenseData.status === 'fulfilled' && expenseData.value) setExpenses(expenseData.value)
      } catch (err) {
        console.error('Failed to load data:', err)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}
