import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Task, TaskStatus, TaskPriority } from '../lib/types'

export function useTasks(userId: string | null) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('tasks')
        .select(`
          *,
          task_labels(label_id, labels(*)),
          task_assignees(member_id, team_members(*))
        `)
        .eq('user_id', userId)
        .order('position', { ascending: true })
        .order('created_at', { ascending: true })

      if (fetchError) throw fetchError

      const normalized = (data || []).map((t: any) => ({
        ...t,
        labels: t.task_labels?.map((tl: any) => tl.labels).filter(Boolean) ?? [],
        assignees: t.task_assignees?.map((ta: any) => ta.team_members).filter(Boolean) ?? [],
      }))

      setTasks(normalized)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const createTask = useCallback(async (data: {
    title: string
    description?: string
    priority?: TaskPriority
    due_date?: string
    status?: TaskStatus
    labelIds?: string[]
    assigneeIds?: string[]
  }) => {
    if (!userId) throw new Error('Not authenticated')

    const existing = tasks.filter(t => t.status === (data.status || 'todo'))
    const position = existing.length

    const { data: task, error } = await supabase
      .from('tasks')
      .insert({
        title: data.title,
        description: data.description,
        priority: data.priority || 'normal',
        due_date: data.due_date || null,
        status: data.status || 'todo',
        user_id: userId,
        position,
      })
      .select()
      .single()

    if (error) throw error

    // Attach labels
    if (data.labelIds?.length) {
      await supabase.from('task_labels').insert(
        data.labelIds.map(lid => ({ task_id: task.id, label_id: lid }))
      )
    }

    // Attach assignees
    if (data.assigneeIds?.length) {
      await supabase.from('task_assignees').insert(
        data.assigneeIds.map(mid => ({ task_id: task.id, member_id: mid }))
      )
    }

    // Log activity
    await supabase.from('activity_log').insert({
      task_id: task.id,
      action: 'created',
      new_value: data.status || 'todo',
      user_id: userId,
    })

    await fetchTasks()
    return task
  }, [userId, tasks, fetchTasks])

  const updateTask = useCallback(async (id: string, updates: Partial<Task> & {
    labelIds?: string[]
    assigneeIds?: string[]
  }) => {
    if (!userId) throw new Error('Not authenticated')

    const original = tasks.find(t => t.id === id)
    const { labelIds, assigneeIds, labels, assignees, ...taskUpdates } = updates

    if (Object.keys(taskUpdates).length > 0) {
      const { error } = await supabase
        .from('tasks')
        .update(taskUpdates)
        .eq('id', id)
        .eq('user_id', userId)

      if (error) throw error
    }

    // Update labels
    if (labelIds !== undefined) {
      await supabase.from('task_labels').delete().eq('task_id', id)
      if (labelIds.length > 0) {
        await supabase.from('task_labels').insert(
          labelIds.map(lid => ({ task_id: id, label_id: lid }))
        )
      }
    }

    // Update assignees
    if (assigneeIds !== undefined) {
      await supabase.from('task_assignees').delete().eq('task_id', id)
      if (assigneeIds.length > 0) {
        await supabase.from('task_assignees').insert(
          assigneeIds.map(mid => ({ task_id: id, member_id: mid }))
        )
      }
    }

    // Log status change
    if (taskUpdates.status && original && taskUpdates.status !== original.status) {
      await supabase.from('activity_log').insert({
        task_id: id,
        action: 'status_changed',
        old_value: original.status,
        new_value: taskUpdates.status,
        user_id: userId,
      })
    }

    // Log priority change
    if (taskUpdates.priority && original && taskUpdates.priority !== original.priority) {
      await supabase.from('activity_log').insert({
        task_id: id,
        action: 'priority_changed',
        old_value: original.priority,
        new_value: taskUpdates.priority,
        user_id: userId,
      })
    }

    await fetchTasks()
  }, [userId, tasks, fetchTasks])

  const moveTask = useCallback(async (id: string, newStatus: TaskStatus) => {
    // Optimistic update
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t))

    // Assign position at end of target column
    const targetColumnTasks = tasks.filter(t => t.id !== id && t.status === newStatus)
    const position = targetColumnTasks.length

    await updateTask(id, { status: newStatus, position })
  }, [updateTask, tasks])

  const deleteTask = useCallback(async (id: string) => {
    if (!userId) throw new Error('Not authenticated')

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (error) throw error

    setTasks(prev => prev.filter(t => t.id !== id))
  }, [userId])

  return { tasks, loading, error, createTask, updateTask, moveTask, deleteTask, refetch: fetchTasks }
}
