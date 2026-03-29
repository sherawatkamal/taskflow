import { useState } from 'react'
import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react'
import { useAuth } from './hooks/useAuth'
import { useTasks } from './hooks/useTasks'
import { useLabels } from './hooks/useLabels'
import { useTeamMembers } from './hooks/useTeamMembers'
import type { Task, TaskStatus } from './lib/types'
import { Board } from './components/Board/Board'
import { Header } from './components/Header/Header'
import { TaskModal } from './components/TaskModal/TaskModal'
import { CreateTaskModal } from './components/TaskModal/CreateTaskModal'
import { LabelManager } from './components/Labels/LabelManager'
import { TeamManager } from './components/Team/TeamManager'

export default function App() {
  const { loading: authLoading, error: authError, userId } = useAuth()
  const { tasks, loading: tasksLoading, error: tasksError, createTask, updateTask, moveTask, deleteTask, refetch } = useTasks(userId)
  const { labels, createLabel, deleteLabel } = useLabels(userId)
  const { members, createMember, deleteMember } = useTeamMembers(userId)

  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [createStatus, setCreateStatus] = useState<TaskStatus | null>(null)
  const [showLabels, setShowLabels] = useState(false)
  const [showTeam, setShowTeam] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [labelFilter, setLabelFilter] = useState('')

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={28} className="animate-spin text-brand-600" />
          <p className="text-sm text-gray-500 font-medium">Setting up your workspace…</p>
        </div>
      </div>
    )
  }

  if (authError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-sm w-full bg-white rounded-xl shadow-card p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto">
            <AlertTriangle size={20} className="text-red-500" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">Connection error</h2>
            <p className="text-sm text-gray-500 mt-1">{authError}</p>
            <p className="text-xs text-gray-400 mt-2">Check your Supabase configuration in the .env file.</p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header
        tasks={tasks}
        labels={labels}
        searchQuery={searchQuery}
        priorityFilter={priorityFilter}
        labelFilter={labelFilter}
        onSearchChange={setSearchQuery}
        onPriorityChange={setPriorityFilter}
        onLabelChange={setLabelFilter}
        onAddTask={() => setCreateStatus('todo')}
        onOpenTeam={() => setShowTeam(true)}
        onOpenLabels={() => setShowLabels(true)}
      />

      <main className="flex-1 py-6 overflow-hidden">
        {tasksError ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 min-h-[400px]">
            <AlertTriangle size={24} className="text-red-400" />
            <p className="text-sm text-gray-600">{tasksError}</p>
            <button
              onClick={refetch}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-brand-600 border border-brand-200 rounded-lg hover:bg-brand-50 transition-colors"
            >
              <RefreshCw size={13} />
              Retry
            </button>
          </div>
        ) : (
          <Board
            tasks={tasks}
            loading={tasksLoading}
            searchQuery={searchQuery}
            priorityFilter={priorityFilter}
            labelFilter={labelFilter}
            onAddTask={(status) => setCreateStatus(status)}
            onTaskClick={setSelectedTask}
            onMoveTask={moveTask}
          />
        )}
      </main>

      {/* Task detail modal */}
      <TaskModal
        task={selectedTask}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onSave={updateTask}
        onDelete={deleteTask}
        labels={labels}
        members={members}
        userId={userId || ''}
      />

      {/* Create task modal */}
      <CreateTaskModal
        isOpen={!!createStatus}
        onClose={() => setCreateStatus(null)}
        defaultStatus={createStatus || 'todo'}
        labels={labels}
        members={members}
        onCreate={createTask}
      />

      {/* Label manager */}
      <LabelManager
        isOpen={showLabels}
        onClose={() => setShowLabels(false)}
        labels={labels}
        onCreateLabel={createLabel}
        onDeleteLabel={deleteLabel}
      />

      {/* Team manager */}
      <TeamManager
        isOpen={showTeam}
        onClose={() => setShowTeam(false)}
        members={members}
        onCreateMember={createMember}
        onDeleteMember={deleteMember}
      />
    </div>
  )
}
