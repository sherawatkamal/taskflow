import { useState } from 'react'
import { Search, Plus, Users, Tag, LayoutDashboard, X, SlidersHorizontal } from 'lucide-react'
import type { Task, Label } from '../../lib/types'
import { Button } from '../UI/Button'

interface HeaderProps {
  tasks: Task[]
  labels: Label[]
  searchQuery: string
  priorityFilter: string
  labelFilter: string
  onSearchChange: (q: string) => void
  onPriorityChange: (p: string) => void
  onLabelChange: (l: string) => void
  onAddTask: () => void
  onOpenTeam: () => void
  onOpenLabels: () => void
}

export function Header({
  tasks,
  labels,
  searchQuery,
  priorityFilter,
  labelFilter,
  onSearchChange,
  onPriorityChange,
  onLabelChange,
  onAddTask,
  onOpenTeam,
  onOpenLabels,
}: HeaderProps) {
  const [showFilters, setShowFilters] = useState(false)

  const totalTasks = tasks.length
  const doneTasks = tasks.filter(t => t.status === 'done').length
  const overdueTasks = tasks.filter(t => {
    if (!t.due_date || t.status === 'done') return false
    return new Date(t.due_date) < new Date(new Date().toDateString())
  }).length

  const hasActiveFilters = priorityFilter || labelFilter

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <LayoutDashboard size={16} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-gray-900 leading-none">TaskFlow</h1>
            <p className="text-[10px] text-gray-400 mt-0.5">Personal workspace</p>
          </div>
        </div>

        {/* Stats */}
        <div className="hidden md:flex items-center gap-6">
          <Stat label="Total" value={totalTasks} color="text-gray-700" />
          <Stat label="Done" value={doneTasks} color="text-emerald-600" />
          {overdueTasks > 0 && <Stat label="Overdue" value={overdueTasks} color="text-red-500" />}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon={<Tag size={14} />}
            onClick={onOpenLabels}
            className="hidden sm:inline-flex"
          >
            Labels
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<Users size={14} />}
            onClick={onOpenTeam}
            className="hidden sm:inline-flex"
          >
            Team
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Plus size={14} />}
            onClick={onAddTask}
          >
            <span className="hidden sm:inline">New Task</span>
          </Button>
        </div>
      </div>

      {/* Search & Filter bar */}
      <div className="flex items-center gap-3 px-6 pb-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
          />
          {searchQuery && (
            <button onClick={() => onSearchChange('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X size={12} />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowFilters(f => !f)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
            hasActiveFilters || showFilters
              ? 'bg-brand-50 border-brand-200 text-brand-700'
              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
          }`}
        >
          <SlidersHorizontal size={13} />
          Filters
          {hasActiveFilters && (
            <span className="w-4 h-4 rounded-full bg-brand-600 text-white text-[9px] flex items-center justify-center">
              {(priorityFilter ? 1 : 0) + (labelFilter ? 1 : 0)}
            </span>
          )}
        </button>

        {hasActiveFilters && (
          <button
            onClick={() => { onPriorityChange(''); onLabelChange('') }}
            className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="flex items-center gap-4 px-6 pb-3 border-t border-gray-100 pt-3 bg-gray-50/50 animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-500">Priority:</span>
            <div className="flex gap-1">
              {['', 'low', 'normal', 'high'].map(p => (
                <button
                  key={p}
                  onClick={() => onPriorityChange(p)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                    priorityFilter === p ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {p ? p.charAt(0).toUpperCase() + p.slice(1) : 'All'}
                </button>
              ))}
            </div>
          </div>

          {labels.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-500">Label:</span>
              <div className="flex gap-1 flex-wrap">
                <button
                  onClick={() => onLabelChange('')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                    !labelFilter ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  All
                </button>
                {labels.map(label => (
                  <button
                    key={label.id}
                    onClick={() => onLabelChange(label.id === labelFilter ? '' : label.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-all`}
                    style={labelFilter === label.id ? {
                      backgroundColor: label.color,
                      color: 'white',
                      borderColor: label.color,
                    } : {
                      backgroundColor: `${label.color}15`,
                      color: label.color,
                      borderColor: `${label.color}33`,
                    }}
                  >
                    {label.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="text-center">
      <div className={`text-lg font-bold leading-none ${color}`}>{value}</div>
      <div className="text-[10px] text-gray-400 mt-0.5">{label}</div>
    </div>
  )
}
