import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { ActivityLog } from '../lib/types'

export function useActivityLog(taskId: string | null) {
  const [activity, setActivity] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(false)

  const fetchActivity = useCallback(async () => {
    if (!taskId) return
    setLoading(true)
    const { data } = await supabase
      .from('activity_log')
      .select('*')
      .eq('task_id', taskId)
      .order('created_at', { ascending: false })
    setActivity(data || [])
    setLoading(false)
  }, [taskId])

  useEffect(() => { fetchActivity() }, [fetchActivity])

  return { activity, loading, refetch: fetchActivity }
}
