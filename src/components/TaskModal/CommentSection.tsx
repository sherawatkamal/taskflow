import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { Send, Trash2, MessageSquare } from 'lucide-react'
import { useComments } from '../../hooks/useComments'
import { Button } from '../UI/Button'

interface CommentSectionProps {
  taskId: string
  userId: string
}

export function CommentSection({ taskId, userId }: CommentSectionProps) {
  const { comments, loading, addComment, deleteComment } = useComments(taskId, userId)
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    setSubmitting(true)
    try {
      await addComment(text.trim())
      setText('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map(i => (
            <div key={i} className="animate-pulse space-y-1.5">
              <div className="h-3 bg-gray-200 rounded w-1/4" />
              <div className="h-8 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <MessageSquare size={28} className="text-gray-200 mb-2" />
          <p className="text-sm text-gray-400 font-medium">No comments yet</p>
          <p className="text-xs text-gray-300 mt-1">Be the first to add a comment</p>
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map(comment => (
            <div key={comment.id} className="group flex gap-3">
              <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center text-xs font-semibold text-brand-700 flex-shrink-0">
                Me
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-semibold text-gray-800">You</span>
                  <span className="text-[10px] text-gray-400">
                    {format(parseISO(comment.created_at), 'MMM d · h:mm a')}
                  </span>
                </div>
                <p className="text-sm text-gray-700 mt-0.5 leading-relaxed">{comment.content}</p>
              </div>
              <button
                onClick={() => deleteComment(comment.id)}
                className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all p-1 flex-shrink-0"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
        />
        <Button
          type="submit"
          variant="primary"
          size="sm"
          loading={submitting}
          disabled={!text.trim()}
          icon={<Send size={13} />}
        >
          Send
        </Button>
      </form>
    </div>
  )
}
