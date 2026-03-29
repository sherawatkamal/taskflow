import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Label } from '../lib/types'

export function useLabels(userId: string | null) {
  const [labels, setLabels] = useState<Label[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLabels = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    const { data } = await supabase
      .from('labels')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
    setLabels(data || [])
    setLoading(false)
  }, [userId])

  useEffect(() => { fetchLabels() }, [fetchLabels])

  const createLabel = useCallback(async (name: string, color: string) => {
    if (!userId) return
    const { data, error } = await supabase
      .from('labels')
      .insert({ name, color, user_id: userId })
      .select()
      .single()
    if (error) throw error
    setLabels(prev => [...prev, data])
    return data
  }, [userId])

  const deleteLabel = useCallback(async (id: string) => {
    await supabase.from('labels').delete().eq('id', id)
    setLabels(prev => prev.filter(l => l.id !== id))
  }, [])

  return { labels, loading, createLabel, deleteLabel, refetch: fetchLabels }
}
