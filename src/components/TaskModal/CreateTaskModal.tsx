import { useState } from 'react'
import { AlertCircle, ChevronDown } from 'lucide-react'
import type { TaskStatus, TaskPriority, Label, TeamMember } from '../../lib/types'
import { COLUMNS, PRIORITY_CONFIG } from '../../lib/types'
import { Modal } from '../UI/Modal'
import { Button } from '../UI/Button'
import { Input, Textarea } from '../UI/Input'
import { Avatar } from '../UI/Badge'

interface CreateTaskModalProps {
  isOpen: boolean
  onClose: () => void
  defaultStatus?: TaskStatus
  labels: Label[]
  members: TeamMember[]
  onCreate: (data: any) => Promise<void>
}

export function CreateTaskModal({ isOpen, onClose, defaultStatus = 'todo', labels, members, onCreate }: CreateTaskModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>(defaultStatus)
  const [priority, setPriority] = useState<TaskPriority>('normal')
  const [dueDate, setDueDate] = useState('')
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([])
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function reset() {
    setTitle('')
    setDescription('')
    setStatus(defaultStatus)
    setPriority('normal')
    setDueDate('')
    setSelectedLabelIds([])
    setSelectedMemberIds([])
    setError(null)
  }

  function handleClose() {
    reset()
    onClose()
  }

  async function handleCreate() {
    if (!title.trim()) { setError('Task title is required'); return }
    setSaving(true)
    setError(null)
    try {
      await onCreate({
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        due_date: dueDate || undefined,
        labelIds: selectedLabelIds,
        assigneeIds: selectedMemberIds,
      })
      handleClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task')
    } finally {
      setSaving(false)
    }
  }

  function toggleLabel(id: string) {
    setSelectedLabelIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  function toggleMember(id: string) {
    setSelectedMemberIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create new task" size="md">
      <div className="p-6 space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        <Input
          label="Task title *"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          autoFocus
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleCreate()}
        />

        <Textarea
          label="Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Add details, acceptance criteria, or context..."
        />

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

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-600">Due Date</label>
          <input
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
          />
        </div>

        {labels.length > 0 && (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-gray-600">Labels</label>
            <div className="flex flex-wrap gap-2">
              {labels.map(label => {
                const selected = selectedLabelIds.includes(label.id)
                return (
                  <button
                    key={label.id}
                    type="button"
                    onClick={() => toggleLabel(label.id)}
                    className="px-2.5 py-1 rounded-full text-xs font-medium border transition-all"
                    style={selected ? {
                      backgroundColor: label.color,
                      color: 'white',
                      borderColor: label.color,
                    } : {
                      backgroundColor: `${label.color}15`,
                      color: label.color,
                      borderColor: `${label.color}44`,
                    }}
                  >
                    {label.name}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {members.length > 0 && (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-gray-600">Assignees</label>
            <div className="flex flex-wrap gap-2">
              {members.map(member => {
                const selected = selectedMemberIds.includes(member.id)
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => toggleMember(member.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      selected
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Avatar name={member.name} color={member.color} size="xs" />
                    {member.name}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
        <Button variant="secondary" size="sm" onClick={handleClose}>Cancel</Button>
        <Button variant="primary" size="sm" loading={saving} onClick={handleCreate}>
          Create task
        </Button>
      </div>
    </Modal>
  )
}
