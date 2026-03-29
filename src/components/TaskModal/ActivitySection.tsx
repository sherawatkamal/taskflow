import { formatDistanceToNow, parseISO } from 'date-fns'
import { ArrowRight, Plus, Edit3, Activity } from 'lucide-react'
import { useActivityLog } from '../../hooks/useActivityLog'
import { COLUMNS, PRIORITY_CONFIG } from '../../lib/types'

interface ActivitySectionProps {
  taskId: string
}

const actionConfig: Record<string, { icon: React.ReactNode; getMessage: (log: any) => string }> = {
  created: {
    icon: <Plus size={12} />,
    getMessage: (log) => {
      const col = COLUMNS.find(c => c.id === log.new_value)
      return `Task created in ${col?.label || log.new_value}`
    },
  },
  status_changed: {
    icon: <ArrowRight size={12} />,
    getMessage: (log) => {
      const from = COLUMNS.find(c => c.id === log.old_value)?.label || log.old_value
      const to = COLUMNS.find(c => c.id === log.new_value)?.label || log.new_value
      return `Moved from ${from} → ${to}`
    },
  },
  priority_changed: {
    icon: <Edit3 size={12} />,
    getMessage: (log) => {
      const from = PRIORITY_CONFIG[log.old_value as keyof typeof PRIORITY_CONFIG]?.label || log.old_value
      const to = PRIORITY_CONFIG[log.new_value as keyof typeof PRIORITY_CONFIG]?.label || log.new_value
      return `Priority changed from ${from} → ${to}`
    },
  },
}

export function ActivitySection({ taskId }: ActivitySectionProps) {
  const { activity, loading } = useActivityLog(taskId)

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex gap-3 animate-pulse">
            <div className="w-6 h-6 rounded-full bg-gray-200 flex-shrink-0" />
            <div className="flex-1 space-y-1.5 pt-1">
              <div className="h-3 bg-gray-200 rounded w-2/3" />
              <div className="h-2.5 bg-gray-100 rounded w-1/4" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (activity.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10">
        <Activity size={28} className="text-gray-200 mb-2" />
        <p className="text-sm text-gray-400 font-medium">No activity yet</p>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-3 top-3 bottom-3 w-px bg-gray-100" />

      <div className="space-y-4">
        {activity.map(log => {
          const config = actionConfig[log.action]
          if (!config) return null

          return (
            <div key={log.id} className="flex gap-3 relative">
              <div className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 flex-shrink-0 z-10 shadow-sm">
                {config.icon}
              </div>
              <div className="flex-1 pt-0.5">
                <p className="text-sm text-gray-700">{config.getMessage(log)}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatDistanceToNow(parseISO(log.created_at), { addSuffix: true })}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
