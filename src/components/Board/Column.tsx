import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import type { Task, TaskStatus } from '../../lib/types'
import { TaskCard, TaskCardSkeleton } from './TaskCard'

interface ColumnProps {
  id: TaskStatus
  label: string
  color: string
  tasks: Task[]
  loading?: boolean
  onAddTask: (status: TaskStatus) => void
  onTaskClick: (task: Task) => void
}

const statusDot: Record<TaskStatus, string> = {
  todo: 'bg-slate-400',
  in_progress: 'bg-blue-500',
  in_review: 'bg-violet-500',
  done: 'bg-emerald-500',
}

const statusTopBorder: Record<TaskStatus, string> = {
  todo: 'border-t-slate-400',
  in_progress: 'border-t-blue-500',
  in_review: 'border-t-violet-500',
  done: 'border-t-emerald-500',
}

export function Column({ id, label, color, tasks, loading, onAddTask, onTaskClick }: ColumnProps) {
  const [isHovered, setIsHovered] = useState(false)

  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div
      className={`
        flex flex-col rounded-xl border-t-2 ${statusTopBorder[id]}
        bg-white/70 backdrop-blur-sm shadow-sm min-w-[280px] max-w-[320px] w-full
        transition-all duration-200
        ${isOver ? 'ring-2 ring-brand-400 ring-offset-1 bg-brand-50/50' : ''}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${statusDot[id]}`} />
          <span className="text-sm font-semibold text-gray-700">{label}</span>
          <span className="text-xs font-medium text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
            {loading ? '–' : tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(id)}
          className={`
            p-1 rounded-md transition-all duration-150
            ${isHovered ? 'text-gray-600 bg-gray-100' : 'text-transparent'}
            hover:text-gray-800 hover:bg-gray-200
          `}
          title={`Add task to ${label}`}
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Tasks */}
      <div
        ref={setNodeRef}
        className={`
          flex-1 p-3 space-y-2 overflow-y-auto scrollbar-thin min-h-[120px]
          ${isOver ? 'bg-brand-50/30' : ''}
        `}
      >
        {loading ? (
          <>
            <TaskCardSkeleton />
            <TaskCardSkeleton />
          </>
        ) : (
          <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
            {tasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onClick={() => onTaskClick(task)}
              />
            ))}
          </SortableContext>
        )}

        {!loading && tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center mb-2">
              <div className={`w-4 h-4 rounded-full border-2 opacity-30`} style={{ borderColor: color }} />
            </div>
            <p className="text-xs text-gray-400 font-medium">No tasks yet</p>
            <button
              onClick={() => onAddTask(id)}
              className="mt-2 text-xs text-brand-600 hover:text-brand-700 font-medium transition-colors"
            >
              + Add task
            </button>
          </div>
        )}
      </div>

      {/* Add task button at bottom */}
      {!loading && tasks.length > 0 && (
        <div className="px-3 pb-3">
          <button
            onClick={() => onAddTask(id)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all duration-150"
          >
            <Plus size={14} />
            <span>Add task</span>
          </button>
        </div>
      )}
    </div>
  )
}
