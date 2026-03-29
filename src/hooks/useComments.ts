import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Comment } from '../lib/types'

export function useComments(taskId: string | null, userId: string | null) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(false)

  const fetchComments = useCallback(async () => {
    if (!taskId) return
    setLoading(true)
    const { data } = await supabase
      .from('comments')
      .select('*')
      .eq('task_id', taskId)
      .order('created_at', { ascending: true })
    setComments(data || [])
    setLoading(false)
  }, [taskId])

  useEffect(() => { fetchComments() }, [fetchComments])

  const addComment = useCallback(async (content: string) => {
    if (!taskId || !userId) return
    const { data, error } = await supabase
      .from('comments')
      .insert({ task_id: taskId, content, user_id: userId })
      .select()
      .single()
    if (error) throw error
    setComments(prev => [...prev, data])
    return data
  }, [taskId, userId])

  const deleteComment = useCallback(async (id: string) => {
    await supabase.from('comments').delete().eq('id', id)
    setComments(prev => prev.filter(c => c.id !== id))
  }, [])

  return { comments, loading, addComment, deleteComment, refetch: fetchComments }
}
