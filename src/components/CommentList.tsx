import { useState } from 'react';
import { MessageSquare, Pencil, Send, Trash2 } from 'lucide-react';
import type { Member, Task } from '../data';
import type { Store } from '../store';
import { BTN, BTN_ICON, BTN_PRIMARY, FIELD } from './ui';

interface CommentListProps {
  task: Task;
  members: Member[];
  store: Store;
}

export function CommentList({ task, members, store }: CommentListProps) {
  const [text, setText] = useState('');
  const [author, setAuthor] = useState(
    () => members.find((m) => m.id === task.assigneeId)?.name ?? 'team',
  );
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(
    null,
  );
  const authors = [...new Set([...members.map((m) => m.name), 'team'])];

  return (
    <div className="space-y-2 pt-2 border-t-2 border-dashed border-(--ikea-blue-dark)/20">
      <p className="font-extrabold flex items-center gap-1.5">
        <MessageSquare className="h-3.5 w-3.5 text-(--ikea-blue)" />
        <span>Comments ({task.comments.length})</span>
      </p>

      {task.comments.map((c) => (
        <div
          key={c.id}
          className="rounded-xl border border-(--ikea-blue-dark)/30 bg-white p-2.5"
        >
          <div className="flex items-center gap-2 text-[11px]">
            <strong>{c.author}</strong>
            <span className="mono text-(--ink-muted) mr-auto">{c.ts}</span>
            <button
              type="button"
              aria-label="Edit comment"
              onClick={() => setEditing({ id: c.id, text: c.text })}
              className={BTN_ICON}
            >
              <Pencil className="h-3 w-3" />
            </button>
            <button
              type="button"
              aria-label="Delete comment"
              onClick={() => {
                if (window.confirm('Delete this comment?'))
                  store.deleteComment(task.id, c.id);
              }}
              className={BTN_ICON}
            >
              <Trash2 className="h-3 w-3 text-(--status-red)" />
            </button>
          </div>
          {editing?.id === c.id ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editing.text.trim()) return;
                store.editComment(task.id, c.id, editing.text.trim());
                setEditing(null);
              }}
              className="flex gap-2 mt-1.5"
            >
              <input
                autoFocus
                aria-label="Comment text"
                value={editing.text}
                onChange={(e) =>
                  setEditing({ id: c.id, text: e.target.value })
                }
                className={FIELD}
              />
              <button type="submit" className={BTN_PRIMARY}>
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className={BTN}
              >
                Cancel
              </button>
            </form>
          ) : (
            <p className="mt-0.5 text-xs">{c.text}</p>
          )}
        </div>
      ))}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          store.addComment(task.id, author, text.trim());
          setText('');
        }}
        className="flex flex-wrap gap-2"
      >
        <select
          aria-label="Comment author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          className="min-h-10 px-2 rounded-xl border-2 border-(--ikea-blue-dark) bg-white font-semibold"
        >
          {authors.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 min-w-40 min-h-10 px-3 rounded-xl border-2 border-(--ikea-blue-dark) bg-white"
        />
        <button type="submit" aria-label="Send comment" className={BTN_PRIMARY}>
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
