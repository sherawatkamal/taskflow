interface BadgeProps {
  label: string
  color: string
  onRemove?: () => void
  size?: 'sm' | 'md'
}

export function Badge({ label, color, onRemove, size = 'md' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5'}`}
      style={{ backgroundColor: `${color}22`, color, border: `1px solid ${color}44` }}
    >
      {label}
      {onRemove && (
        <button
          onClick={onRemove}
          className="hover:opacity-70 transition-opacity leading-none"
          type="button"
        >
          ×
        </button>
      )}
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: string }) {
  const configs: Record<string, { label: string; color: string }> = {
    low: { label: 'Low', color: '#10B981' },
    normal: { label: 'Normal', color: '#3B82F6' },
    high: { label: 'High', color: '#EF4444' },
  }
  const config = configs[priority] || configs.normal
  return <Badge label={config.label} color={config.color} size="sm" />
}

interface AvatarProps {
  name: string
  color: string
  size?: 'xs' | 'sm' | 'md'
}

export function Avatar({ name, color, size = 'sm' }: AvatarProps) {
  const sizes = { xs: 'w-5 h-5 text-[9px]', sm: 'w-6 h-6 text-[10px]', md: 'w-8 h-8 text-xs' }
  return (
    <div
      className={`${sizes[size]} rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0`}
      style={{ backgroundColor: color }}
      title={name}
    >
      {name.slice(0, 2).toUpperCase()}
    </div>
  )
}

export function AvatarStack({ members, max = 3 }: { members: { name: string; color: string }[]; max?: number }) {
  const shown = members.slice(0, max)
  const extra = members.length - max

  return (
    <div className="flex -space-x-1.5">
      {shown.map((m, i) => (
        <div key={i} className="ring-2 ring-white rounded-full">
          <Avatar name={m.name} color={m.color} size="xs" />
        </div>
      ))}
      {extra > 0 && (
        <div className="ring-2 ring-white rounded-full w-5 h-5 bg-gray-200 flex items-center justify-center text-[9px] font-semibold text-gray-600">
          +{extra}
        </div>
      )}
    </div>
  )
}
