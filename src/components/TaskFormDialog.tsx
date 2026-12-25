import { useState } from 'react';
import type { Member } from '../data';
import type { TaskInput } from '../store';
import { Modal } from './Modal';
import { BTN, BTN_PRIMARY, FIELD } from './ui';

interface TaskFormDialogProps {
  members: Member[];
  onSubmit: (input: TaskInput) => void;
  onClose: () => void;
}

export function TaskFormDialog({
  members,
  onSubmit,
  onClose,
}: TaskFormDialogProps) {
  const [form, setForm] = useState<TaskInput>({
    title: '',
    description: '',
    assigneeId: members[0]?.id ?? '',
    priority: 'MEDIUM',
    hours: 4,
    dueDateIso: '2026-12-25',
    suggestedFinishIso: '2026-12-23',
    isBlocker: false,
  });
  const set = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <Modal title="Pin a New Task!" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (form.title.trim()) onSubmit(form);
        }}
        className="p-5 space-y-3 text-xs max-h-[70dvh] overflow-y-auto"
      >
        <label className="block space-y-1">
          <span className="font-extrabold">Task Title *</span>
          <input
            required
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="e.g. Polish landing page confetti"
            className={FIELD}
          />
        </label>
        <label className="block space-y-1">
          <span className="font-extrabold">Description</span>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            className={`${FIELD} py-2`}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="font-extrabold">Assignee</span>
            <select
              value={form.assigneeId}
              onChange={(e) => set('assigneeId', e.target.value)}
              className={FIELD}
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.division})
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-extrabold">Hours</span>
            <input
              type="number"
              min="1"
              max="40"
              value={form.hours}
              onChange={(e) => set('hours', Number(e.target.value))}
              className={FIELD}
            />
          </label>
          <label className="space-y-1">
            <span className="font-extrabold">Deadline</span>
            <input
              type="date"
              required
              value={form.dueDateIso}
              onChange={(e) => set('dueDateIso', e.target.value)}
              className={FIELD}
            />
          </label>
          <label className="space-y-1">
            <span className="font-extrabold">Suggested Finish</span>
            <input
              type="date"
              required
              value={form.suggestedFinishIso}
              onChange={(e) => set('suggestedFinishIso', e.target.value)}
              className={FIELD}
            />
          </label>
        </div>
        <label className="flex items-center gap-2 pt-1 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isBlocker}
            onChange={(e) => set('isBlocker', e.target.checked)}
          />
          <span className="font-extrabold">Mark as Blocker</span>
        </label>
        <div className="pt-2 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={BTN}>
            Cancel
          </button>
          <button type="submit" className={BTN_PRIMARY}>
            Pin Task!
          </button>
        </div>
      </form>
    </Modal>
  );
}
