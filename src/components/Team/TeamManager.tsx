import { useState } from 'react'
import { Trash2, Plus, Users } from 'lucide-react'
import type { TeamMember } from '../../lib/types'
import { MEMBER_COLORS } from '../../lib/types'
import { Modal } from '../UI/Modal'
import { Button } from '../UI/Button'
import { Input } from '../UI/Input'
import { Avatar } from '../UI/Badge'

interface TeamManagerProps {
  isOpen: boolean
  onClose: () => void
  members: TeamMember[]
  onCreateMember: (name: string, color: string) => Promise<any>
  onDeleteMember: (id: string) => Promise<void>
}

export function TeamManager({ isOpen, onClose, members, onCreateMember, onDeleteMember }: TeamManagerProps) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(MEMBER_COLORS[5])
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  async function handleCreate() {
    if (!name.trim()) { setError('Name required'); return }
    setCreating(true)
    setError('')
    try {
      await onCreateMember(name.trim(), color)
      setName('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add')
    } finally {
      setCreating(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Team Members" size="sm">
      <div className="p-6 space-y-5">
        {/* Add member */}
        <div className="space-y-3">
          <Input
            label="Member name"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder='e.g. "Alex Kim"'
            error={error}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-600">Avatar color</label>
            <div className="flex gap-2 flex-wrap">
              {MEMBER_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full transition-transform hover:scale-110 flex items-center justify-center ${color === c ? 'ring-2 ring-offset-1 ring-gray-400 scale-110' : ''}`}
                  style={{ backgroundColor: c }}
                >
                  {color === c && <span className="text-white text-xs font-bold">✓</span>}
                </button>
              ))}
            </div>
          </div>

          {name && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Avatar name={name} color={color} size="md" />
              <div>
                <p className="text-sm font-medium text-gray-800">{name}</p>
                <p className="text-xs text-gray-400">Preview</p>
              </div>
            </div>
          )}

          <Button
            variant="primary"
            size="sm"
            icon={<Plus size={13} />}
            loading={creating}
            onClick={handleCreate}
            className="w-full"
          >
            Add member
          </Button>
        </div>

        {/* Members list */}
        {members.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-500">{members.length} member{members.length !== 1 ? 's' : ''}</p>
            <div className="space-y-1">
              {members.map(member => (
                <div key={member.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={member.name} color={member.color} size="sm" />
                    <span className="text-sm text-gray-700">{member.name}</span>
                  </div>
                  <button
                    onClick={() => onDeleteMember(member.id)}
                    className="text-gray-300 hover:text-red-400 transition-colors p-1"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {members.length === 0 && (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <Users size={24} className="text-gray-200 mb-2" />
            <p className="text-xs text-gray-400">No team members yet. Add your team!</p>
          </div>
        )}
      </div>
    </Modal>
  )
}
