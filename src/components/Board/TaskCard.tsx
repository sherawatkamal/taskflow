import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { format, isPast, isToday, isTomorrow, parseISO } from 'date-fns'
import { Calendar, GripVertical } from 'lucide-react'
import type { Task } from '../../lib/types'
import { Badge, AvatarStack, PriorityBadge } from '../UI/Badge'

interface TaskCardProps {
  task: Task
  onClick: () => void
  isDragging?: boolean
}

function getDueDateInfo(due_date?: string) {
  if (!due_date) return null
  const date = parseISO(due_date)
  const overdue = isPast(date) && !isToday(date)
  const dueToday = isToday(date)
  const dueTomorrow = isTomorrow(date)

  let label = format(date, 'MMM d')
  let color = '#6B7280'
  let bg = '#F3F4F6'

  if (overdue) { color = '#EF4444'; bg = '#FEF2F2' }
  else if (dueToday) { color = '#F97316'; bg = '#FFF7ED' }
  else if (dueTomorrow) { color = '#EAB308'; bg = '#FEFCE8' }

  return { label, color, bg, overdue, dueToday }
}

export function TaskCard({ task, onClick, isDragging }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: sortableDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: sortableDragging ? 0.4 : 1,
  }

  const dueDateInfo = getDueDateInfo(task.due_date)

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        group bg-white rounded-lg border border-gray-100 shadow-card
        hover:shadow-card-hover hover:border-gray-200 transition-all duration-150
        ${isDragging ? 'cursor-grabbing' : 'cursor-pointer'}
        animate-slide-up
      `}
    >
      <div className="p-3">
        {/* Priority indicator bar */}
        <div className="flex items-start gap-2">
          <button
            {...attributes}
            {...listeners}
            className="mt-0.5 text-gray-300 hover:text-gray-500 transition-colors cursor-grab active:cursor-grabbing flex-shrink-0 opacity-0 group-hover:opacity-100"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical size={14} />
          </button>

          <div className="flex-1 min-w-0" onClick={onClick}>
            {/* Labels */}
            {task.labels && task.labels.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {task.labels.slice(0, 3).map(label => (
                  <Badge key={label.id} label={label.name} color={label.color} size="sm" />
                ))}
                {task.labels.length > 3 && (
                  <span className="text-[10px] text-gray-400">+{task.labels.length - 3}</span>
                )}
              </div>
            )}

            {/* Title */}
            <p className="text-sm font-medium text-gray-800 leading-snug mb-2 line-clamp-2">
              {task.title}
            </p>

            {/* Footer */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PriorityBadge priority={task.priority} />

                {dueDateInfo && (
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                    style={{ color: dueDateInfo.color, backgroundColor: dueDateInfo.bg }}
                  >
                    <Calendar size={9} />
                    {dueDateInfo.label}
                  </span>
                )}
              </div>

              {task.assignees && task.assignees.length > 0 && (
                <AvatarStack members={task.assignees} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function TaskCardSkeleton() {
  return (
    <div className="bg-white rounded-lg border border-gray-100 p-3 animate-pulse">
      <div className="h-3 bg-gray-200 rounded w-3/4 mb-2" />
      <div className="h-3 bg-gray-200 rounded w-1/2 mb-3" />
      <div className="flex gap-2">
        <div className="h-4 bg-gray-200 rounded-full w-12" />
        <div className="h-4 bg-gray-200 rounded-full w-16" />
      </div>
    </div>
  )
}
