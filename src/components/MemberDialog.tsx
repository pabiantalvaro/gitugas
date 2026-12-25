import { Pencil, Trash2 } from 'lucide-react';
import { STAGE_META, type Member, type Task } from '../data';
import { Modal } from './Modal';
import { BTN, BTN_DANGER } from './ui';

interface MemberDialogProps {
  member: Member;
  tasks: Task[];
  onSelectTask: (taskId: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function MemberDialog({
  member,
  tasks,
  onSelectTask,
  onEdit,
  onDelete,
  onClose,
}: MemberDialogProps) {
  return (
    <Modal
      title={member.name}
      eyebrow={`${member.division} · ${member.roleLabel}`}
      onClose={onClose}
    >
      <div className="p-5 space-y-2.5 max-h-[60dvh] overflow-y-auto">
        <div className="flex justify-end gap-2 text-xs">
          <button type="button" onClick={onEdit} className={BTN}>
            <Pencil className="h-3.5 w-3.5" /> Edit
          </button>
          <button type="button" onClick={onDelete} className={BTN_DANGER}>
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
        {tasks
          .filter((t) => t.assigneeId === member.id)
          .map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => onSelectTask(task.id)}
              className="w-full text-left rounded-xl border-2 border-(--ikea-blue-dark) bg-white p-3 hover:bg-(--bg-yellow-soft) transition-colors flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-extrabold truncate">{task.title}</p>
                <p className="mono text-[11px] text-(--ink-muted)">
                  {task.code} · due {task.dueDateIso.slice(5)} · {task.hours}h
                </p>
              </div>
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-(--ikea-blue-dark) shrink-0"
                style={{
                  backgroundColor: STAGE_META[task.stage].bg,
                  color: STAGE_META[task.stage].fg,
                }}
              >
                {STAGE_META[task.stage].label}
              </span>
            </button>
          ))}
      </div>
    </Modal>
  );
}
