import { useState } from 'react'
import { Trash2, Plus, Tag } from 'lucide-react'
import type { Label } from '../../lib/types'
import { LABEL_COLORS } from '../../lib/types'
import { Modal } from '../UI/Modal'
import { Button } from '../UI/Button'
import { Input } from '../UI/Input'

interface LabelManagerProps {
  isOpen: boolean
  onClose: () => void
  labels: Label[]
  onCreateLabel: (name: string, color: string) => Promise<any>
  onDeleteLabel: (id: string) => Promise<void>
}

export function LabelManager({ isOpen, onClose, labels, onCreateLabel, onDeleteLabel }: LabelManagerProps) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(LABEL_COLORS[5])
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  async function handleCreate() {
    if (!name.trim()) { setError('Label name required'); return }
    setCreating(true)
    setError('')
    try {
      await onCreateLabel(name.trim(), color)
      setName('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create')
    } finally {
      setCreating(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Manage Labels" size="sm">
      <div className="p-6 space-y-5">
        {/* Create new label */}
        <div className="space-y-3">
          <Input
            label="Label name"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder='e.g. "Bug", "Feature", "Design"'
            error={error}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-600">Color</label>
            <div className="flex gap-2 flex-wrap">
              {LABEL_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full transition-transform hover:scale-110 ${color === c ? 'ring-2 ring-offset-1 ring-gray-400 scale-110' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            icon={<Plus size={13} />}
            loading={creating}
            onClick={handleCreate}
            className="w-full"
          >
            Create label
          </Button>
        </div>

        {/* Existing labels */}
        {labels.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-500">Existing labels</p>
            <div className="space-y-1">
              {labels.map(label => (
                <div key={label.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: label.color }} />
                    <span className="text-sm text-gray-700">{label.name}</span>
                  </div>
                  <button
                    onClick={() => onDeleteLabel(label.id)}
                    className="text-gray-300 hover:text-red-400 transition-colors p-1"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {labels.length === 0 && (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <Tag size={24} className="text-gray-200 mb-2" />
            <p className="text-xs text-gray-400">No labels yet. Create your first one!</p>
          </div>
        )}
      </div>
    </Modal>
  )
}
