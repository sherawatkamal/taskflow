import { useState, useMemo } from 'react'
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
} from '@dnd-kit/core'
import type { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core'
import type { Task, TaskStatus } from '../../lib/types'
import { COLUMNS } from '../../lib/types'
import { Column } from './Column'
import { TaskCard } from './TaskCard'

interface BoardProps {
  tasks: Task[]
  loading: boolean
  searchQuery: string
  priorityFilter: string
  labelFilter: string
  onAddTask: (status: TaskStatus) => void
  onTaskClick: (task: Task) => void
  onMoveTask: (id: string, newStatus: TaskStatus) => void
}

export function Board({
  tasks,
  loading,
  searchQuery,
  priorityFilter,
  labelFilter,
  onAddTask,
  onTaskClick,
  onMoveTask,
}: BoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  )

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false
      if (priorityFilter && task.priority !== priorityFilter) return false
      if (labelFilter && !task.labels?.some(l => l.id === labelFilter)) return false
      return true
    })
  }, [tasks, searchQuery, priorityFilter, labelFilter])

  const tasksByColumn = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    }
    filteredTasks.forEach(task => {
      map[task.status]?.push(task)
    })
    return map
  }, [filteredTasks])

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find(t => t.id === event.active.id)
    if (task) setActiveTask(task)
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const activeTask = tasks.find(t => t.id === active.id)
    if (!activeTask) return

    const overColumn = COLUMNS.find(c => c.id === over.id)
    const overTask = tasks.find(t => t.id === over.id)
    const targetStatus = overColumn?.id || overTask?.status

    if (targetStatus && targetStatus !== activeTask.status) {
      onMoveTask(activeTask.id, targetStatus as TaskStatus)
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveTask(null)

    if (!over || active.id === over.id) return

    const activeTask = tasks.find(t => t.id === active.id)
    if (!activeTask) return

    const overColumn = COLUMNS.find(c => c.id === over.id)
    const overTask = tasks.find(t => t.id === over.id)
    const targetStatus = overColumn?.id || overTask?.status

    if (targetStatus && targetStatus !== activeTask.status) {
      onMoveTask(activeTask.id, targetStatus as TaskStatus)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 h-full overflow-x-auto pb-4 px-6 scrollbar-thin">
        {COLUMNS.map(col => (
          <Column
            key={col.id}
            id={col.id}
            label={col.label}
            color={col.color}
            tasks={tasksByColumn[col.id]}
            loading={loading}
            onAddTask={onAddTask}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask && (
          <div className="rotate-2 scale-105">
            <TaskCard task={activeTask} onClick={() => {}} isDragging />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
