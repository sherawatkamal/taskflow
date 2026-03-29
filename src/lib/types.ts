export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done'
export type TaskPriority = 'low' | 'normal' | 'high'

export interface Label {
  id: string
  name: string
  color: string
  user_id: string
  created_at: string
}

export interface TeamMember {
  id: string
  name: string
  color: string
  avatar_url?: string
  user_id: string
  created_at: string
}

export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  due_date?: string
  user_id: string
  position: number
  created_at: string
  labels?: Label[]
  assignees?: TeamMember[]
}

export interface Comment {
  id: string
  task_id: string
  content: string
  user_id: string
  created_at: string
}

export interface ActivityLog {
  id: string
  task_id: string
  action: string
  old_value?: string
  new_value?: string
  user_id: string
  created_at: string
}

export const COLUMNS: { id: TaskStatus; label: string; color: string; bg: string; border: string }[] = [
  {
    id: 'todo',
    label: 'To Do',
    color: '#64748B',
    bg: 'bg-slate-100',
    border: 'border-slate-400',
  },
  {
    id: 'in_progress',
    label: 'In Progress',
    color: '#3B82F6',
    bg: 'bg-blue-50',
    border: 'border-blue-400',
  },
  {
    id: 'in_review',
    label: 'In Review',
    color: '#8B5CF6',
    bg: 'bg-violet-50',
    border: 'border-violet-400',
  },
  {
    id: 'done',
    label: 'Done',
    color: '#10B981',
    bg: 'bg-emerald-50',
    border: 'border-emerald-400',
  },
]

export const PRIORITY_CONFIG = {
  low: { label: 'Low', color: '#10B981', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  normal: { label: 'Normal', color: '#3B82F6', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  high: { label: 'High', color: '#EF4444', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
}

export const LABEL_COLORS = [
  '#EF4444', '#F97316', '#EAB308', '#22C55E', '#10B981',
  '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#64748B',
]

export const MEMBER_COLORS = [
  '#EF4444', '#F97316', '#EAB308', '#22C55E', '#10B981',
  '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#14B8A6',
]
