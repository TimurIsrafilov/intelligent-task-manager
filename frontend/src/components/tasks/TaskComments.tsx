import { useState, useRef } from 'react';
import { Send, Trash2 } from 'lucide-react';
import type { Comment } from '../../types';
import { useAddComment, useDeleteComment } from '../../hooks/useTasks';
import { useLang } from '../../contexts/LanguageContext';
import { Spinner } from '../ui/Spinner';

interface TaskCommentsProps {
  taskId: string;
  comments: Comment[];
}

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function TaskComments({ taskId, comments }: TaskCommentsProps) {
  const { t } = useLang();
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const addMutation = useAddComment();
  const deleteMutation = useDeleteComment();

  const handlePost = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    addMutation.mutate(
      { taskId, text: trimmed },
      {
        onSuccess: () => {
          setText('');
          textareaRef.current?.focus();
        },
      },
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handlePost();
    }
  };

  return (
    <div className="space-y-4">
      {/* Comment list */}
      {comments.length === 0 ? (
        <p className="text-sm text-gray-400 dark:text-gray-500">{t.noComments}</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="group flex gap-3"
            >
              <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center shrink-0 text-xs font-bold text-blue-600 dark:text-blue-300 mt-0.5">
                U
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words">
                  {comment.text}
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    {formatTime(comment.createdAt)}
                  </span>
                  <button
                    className="text-xs text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => deleteMutation.mutate({ taskId, commentId: comment.id })}
                    disabled={deleteMutation.isPending}
                    aria-label={t.deleteComment}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Add comment */}
      <div className="flex gap-2 items-end">
        <textarea
          ref={textareaRef}
          className="input resize-none flex-1 text-sm"
          rows={2}
          placeholder={t.addCommentPlaceholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          className="btn-primary px-3 py-2 shrink-0 self-end"
          onClick={handlePost}
          disabled={addMutation.isPending || !text.trim()}
          aria-label={t.postComment}
        >
          {addMutation.isPending ? <Spinner size={14} /> : <Send size={14} />}
        </button>
      </div>
      <p className="text-[11px] text-gray-400 dark:text-gray-500">⌘+Enter / Ctrl+Enter {t.postComment}</p>
    </div>
  );
}
