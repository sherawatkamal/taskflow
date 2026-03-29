import { useState, useEffect } from 'react'
import { format, parseISO } from 'date-fns'
import {
  Trash2, Calendar, Tag, Users, MessageSquare,
  Activity, ChevronDown, Check, AlertCircle
} from 'lucide-react'
import type { Task, TaskStatus, TaskPriority, Label, TeamMember } from '../../lib/types'
import { COLUMNS, PRIORITY_CONFIG } from '../../lib/types'
import { Modal } from '../UI/Modal'
import { Button } from '../UI/Button'
import { Input, Textarea } from '../UI/Input'
import { Avatar } from '../UI/Badge'
import { CommentSection } from './CommentSection'
import { ActivitySection } from './ActivitySection'

interface TaskModalProps {
  task: Task | null
  isOpen: boolean
  onClose: () => void
  onSave: (id: string, updates: any) => Promise<void>
  onDelete: (id: string) => Promise<void>
  labels: Label[]
  members: TeamMember[]
  userId: string
}

type Tab = 'details' | 'comments' | 'activity'

export function TaskModal({ task, isOpen, onClose, onSave, onDelete, labels, members, userId }: TaskModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [priority, setPriority] = useState<TaskPriority>('normal')
  const [dueDate, setDueDate] = useState('')
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([])
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('details')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description || '')
      setStatus(task.status)
      setPriority(task.priority)
      setDueDate(task.due_date || '')
      setSelectedLabelIds(task.labels?.map(l => l.id) || [])
      setSelectedMemberIds(task.assignees?.map(m => m.id) || [])
      setError(null)
      setActiveTab('details')
      setConfirmDelete(false)
    }
  }, [task])

  async function handleSave() {
    if (!task || !title.trim()) { setError('Title is required'); return }
    setSaving(true)
    setError(null)
    try {
      await onSave(task.id, {
        title: title.trim(),
        description: description.trim() || null,
        status,
        priority,
        due_date: dueDate || null,
        labelIds: selectedLabelIds,
        assigneeIds: selectedMemberIds,
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!task) return
    if (!confirmDelete) { setConfirmDelete(true); return }
    setDeleting(true)
    try {
      await onDelete(task.id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete')
      setDeleting(false)
    }
  }

  function toggleLabel(id: string) {
    setSelectedLabelIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  function toggleMember(id: string) {
    setSelectedMemberIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  if (!task) return null

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'details', label: 'Details', icon: <Tag size={13} /> },
    { id: 'comments', label: 'Comments', icon: <MessageSquare size={13} /> },
    { id: 'activity', label: 'Activity', icon: <Activity size={13} /> },
  ]

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <div className="flex h-full">
        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Tabs */}
          <div className="flex gap-1 px-6 pt-4 border-b border-gray-100">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg transition-colors
                  ${activeTab === tab.id
                    ? 'text-brand-600 border-b-2 border-brand-600 -mb-px'
                    : 'text-gray-500 hover:text-gray-700'}
                `}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'details' && (
              <div className="space-y-4">
                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                    <AlertCircle size={14} />
                    {error}
                  </div>
                )}

                <Input
                  label="Task title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="What needs to be done?"
                  className="text-base font-medium"
                />

                <Textarea
                  label="Description"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Add more details, context, or notes..."
                  className="min-h-[100px]"
                />

                {/* Status & Priority row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-gray-600">Status</label>
                    <div className="relative">
                      <select
                        value={status}
                        onChange={e => setStatus(e.target.value as TaskStatus)}
                        className="w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 py-2 pr-8 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                      >
                        {COLUMNS.map(col => (
                          <option key={col.id} value={col.id}>{col.label}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-gray-600">Priority</label>
                    <div className="relative">
                      <select
                        value={priority}
                        onChange={e => setPriority(e.target.value as TaskPriority)}
                        className="w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 py-2 pr-8 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                      >
                        {Object.entries(PRIORITY_CONFIG).map(([key, cfg]) => (
                          <option key={key} value={key}>{cfg.label}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Due Date */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-gray-600 flex items-center gap-1.5">
                    <Calendar size={12} />
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                  />
                </div>

                {/* Labels */}
                {labels.length > 0 && (
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-gray-600 flex items-center gap-1.5">
                      <Tag size={12} />
                      Labels
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {labels.map(label => {
                        const selected = selectedLabelIds.includes(label.id)
                        return (
                          <button
                            key={label.id}
                            type="button"
                            onClick={() => toggleLabel(label.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${selected ? 'ring-2 ring-offset-1' : 'opacity-60 hover:opacity-80'}`}
                            style={{
                              backgroundColor: `${label.color}22`,
                              color: label.color,
                              borderColor: `${label.color}44`,
                              outlineColor: label.color,
                            }}
                          >
                            {selected && <Check size={10} />}
                            {label.name}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Assignees */}
                {members.length > 0 && (
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-gray-600 flex items-center gap-1.5">
                      <Users size={12} />
                      Assignees
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {members.map(member => {
                        const selected = selectedMemberIds.includes(member.id)
                        return (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => toggleMember(member.id)}
                            className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                              selected
                                ? 'bg-gray-900 text-white border-gray-900'
                                : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <Avatar name={member.name} color={member.color} size="xs" />
                            {member.name}
                            {selected && <Check size={10} />}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Meta */}
                <div className="text-xs text-gray-400 pt-2">
                  Created {format(parseISO(task.created_at), 'MMM d, yyyy · h:mm a')}
                </div>
              </div>
            )}

            {activeTab === 'comments' && (
              <CommentSection taskId={task.id} userId={userId} />
            )}

            {activeTab === 'activity' && (
              <ActivitySection taskId={task.id} />
            )}
          </div>

          {/* Footer */}
          {activeTab === 'details' && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50">
              <Button
                variant={confirmDelete ? 'danger' : 'ghost'}
                size="sm"
                icon={<Trash2 size={13} />}
                loading={deleting}
                onClick={handleDelete}
              >
                {confirmDelete ? 'Confirm delete' : 'Delete'}
              </Button>

              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={onClose}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" loading={saving} onClick={handleSave}>
                  Save changes
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
