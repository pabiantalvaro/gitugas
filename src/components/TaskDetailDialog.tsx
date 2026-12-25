import { useState } from 'react';
import { MessageSquare, Pencil, Send, Trash2 } from 'lucide-react';
import type { Member, Task, TaskStage } from '../data';
import type { Store } from '../store';
import { Modal } from './Modal';
import { BTN, BTN_DANGER, FIELD } from './ui';

interface TaskDetailDialogProps {
  task: Task;
  members: Member[];
  store: Store;
  onChangeStage: (taskId: string, stage: TaskStage) => void;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function TaskDetailDialog({
  task,
  members,
  store,
  onChangeStage,
  onEdit,
  onDelete,
  onClose,
}: TaskDetailDialogProps) {
  const [commentText, setCommentText] = useState('');

  return (
    <Modal
      title={task.title}
      eyebrow={`${task.code} · ${task.division}`}
      onClose={onClose}
    >
      <div className="p-5 space-y-4 text-xs max-h-[70dvh] overflow-y-auto">
        <p className="text-sm text-(--ink-muted) leading-relaxed">
          {task.description}
        </p>
        <p className="mono text-[11px] text-(--ink-muted)">
          {task.priority} priority · {task.hours}h · due {task.dueDateIso} ·
          suggested {task.suggestedFinishIso}
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onEdit} className={BTN}>
            <Pencil className="h-3.5 w-3.5" /> Edit
          </button>
          <button type="button" onClick={onDelete} className={BTN_DANGER}>
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="font-extrabold">Assignee</span>
            <select
              value={task.assigneeId}
              onChange={(e) => store.reassign(task.id, e.target.value)}
              className={FIELD}
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.division})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="font-extrabold">Stage</span>
            <select
              value={task.stage}
              onChange={(e) =>
                onChangeStage(task.id, e.target.value as TaskStage)
              }
              className={FIELD}
            >
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">Doing</option>
              <option value="DONE">Done</option>
            </select>
          </label>
        </div>

        <div className="flex items-center justify-between rounded-xl border-2 border-(--ikea-blue-dark) bg-white px-3.5 py-2.5">
          <span className="font-bold">Blocker flag</span>
          <button
            type="button"
            onClick={() => store.toggleBlocker(task.id)}
            className="px-3 py-1 rounded-lg font-extrabold border-2 border-(--ikea-blue-dark)"
            style={{
              backgroundColor: task.isBlocker
                ? 'var(--status-red)'
                : 'var(--bg-yellow)',
              color: task.isBlocker ? '#FFFFFF' : '#0B192C',
            }}
          >
            {task.isBlocker ? 'Remove Blocker' : 'Mark Blocker'}
          </button>
        </div>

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
              <div className="flex justify-between text-[11px]">
                <strong>{c.author}</strong>
                <span className="mono text-(--ink-muted)">{c.ts}</span>
              </div>
              <p className="mt-0.5 text-xs">{c.text}</p>
            </div>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!commentText.trim()) return;
              const author =
                members.find((m) => m.id === task.assigneeId)?.name ?? 'team';
              store.addComment(task.id, author, commentText.trim());
              setCommentText('');
            }}
            className="flex gap-2"
          >
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 min-h-10 px-3 rounded-xl border-2 border-(--ikea-blue-dark) bg-white"
            />
            <button
              type="submit"
              aria-label="Send comment"
              className="min-h-10 px-3.5 rounded-xl bg-(--ikea-blue) text-white border-2 border-(--ikea-blue-dark) inline-flex items-center"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </Modal>
  );
}
