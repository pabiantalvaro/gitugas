import { ArrowRight, MessageSquare, Plus, RotateCcw } from 'lucide-react';
import { STAGE_META, type Member, type Task, type TaskStage } from '../data';

interface TaskBoardPageProps {
  tasks: Task[];
  members: Member[];
  onSelectTask: (task: Task) => void;
  onCycleStage: (taskId: string, nextStage: TaskStage) => void;
  onOpenNewTask: () => void;
}

const NEXT_STAGE: Record<TaskStage, TaskStage> = {
  TODO: 'IN_PROGRESS',
  IN_PROGRESS: 'DONE',
  DONE: 'TODO',
};

export function TaskBoardPage({
  tasks,
  members,
  onSelectTask,
  onCycleStage,
  onOpenNewTask,
}: TaskBoardPageProps) {
  const memberMap = new Map(members.map((m) => [m.id, m]));

  return (
    <section
      aria-label="Playful sticky-note task board"
      className="relative pt-6 sm:pt-8 pb-10"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10 items-start">
        {tasks.map((task) => {
          const assignee = memberMap.get(task.assigneeId);
          const stageInfo = STAGE_META[task.stage];
          const isDone = task.stage === 'DONE';

          return (
            <article
              key={task.id}
              className="sticky-note relative rounded-xl p-5 pt-6 flex flex-col justify-between gap-4 min-h-[190px]"
              style={{
                backgroundColor: task.noteColor,
                transform: `rotate(${task.tilt}deg)`,
              }}
            >
              {/* Top Pushpin matching sketch */}
              <span
                className="absolute -top-3.5 left-1/2 -translate-x-1/2 h-6 w-6 rounded-full border-[2.5px] border-(--ikea-blue-dark) shadow-[2px_2px_0_#003366]"
                style={{ backgroundColor: task.pinColor }}
                aria-hidden="true"
              />

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="mono text-[11px] font-extrabold text-(--ikea-blue-dark) opacity-75">
                    {task.code} · {task.division}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-extrabold border border-(--ikea-blue-dark)"
                    style={{
                      backgroundColor: stageInfo.bg,
                      color: stageInfo.fg,
                    }}
                  >
                    {stageInfo.label}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTask(task)}
                  className={`text-left font-display text-lg font-bold leading-snug hover:text-(--ikea-blue) transition-colors ${
                    isDone ? 'line-through opacity-70' : ''
                  }`}
                >
                  {task.title}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t-2 border-dashed border-(--ikea-blue-dark)/20">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="h-7 w-7 rounded-full bg-(--ikea-blue) text-white text-[11px] font-extrabold inline-flex items-center justify-center border-2 border-(--ikea-blue-dark) shrink-0">
                    {assignee?.name.slice(0, 2).toUpperCase() ?? 'TM'}
                  </span>
                  <div className="text-[11px] leading-tight truncate">
                    <p className="font-bold text-(--ink) truncate">
                      {assignee?.name ?? 'unassigned'}
                    </p>
                    <p className="mono text-(--ink-muted)">
                      due {task.dueDateIso.slice(5)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {task.comments.length > 0 && (
                    <span className="inline-flex items-center gap-0.5 mono text-[11px] font-bold text-(--ink-muted)">
                      <MessageSquare className="h-3 w-3" />
                      {task.comments.length}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onCycleStage(task.id, NEXT_STAGE[task.stage])}
                    title={`Move to ${STAGE_META[NEXT_STAGE[task.stage]].label}`}
                    className={`inline-flex items-center gap-1 min-h-8 px-2.5 rounded-lg text-[11px] font-bold border-2 border-(--ikea-blue-dark) shadow-[2px_2px_0_#003366] active:translate-y-0.5 ${
                      isDone
                        ? 'bg-white hover:bg-(--ikea-blue-soft) text-(--ikea-blue-dark)'
                        : 'bg-(--ikea-blue) hover:bg-(--ikea-blue-hover) text-white'
                    }`}
                  >
                    <span>{isDone ? 'Reopen' : 'Next'}</span>
                    {isDone ? (
                      <RotateCcw className="h-3 w-3" />
                    ) : (
                      <ArrowRight className="h-3 w-3" />
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}

        {/* Playful Starburst Sticker CTA (+ New Task!) matching Sketch 2 */}
        <div className="flex items-center justify-center min-h-[190px] sm:max-lg:[&:nth-child(2n+1)]:col-span-2 lg:[&:nth-child(3n+1)]:col-span-3">
          <button
            type="button"
            onClick={onOpenNewTask}
            className="group relative h-44 w-44 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--ikea-blue-dark) transition-transform hover:scale-105 hover:rotate-6 active:scale-95"
            aria-label="Add new task"
          >
            <svg
              viewBox="0 0 180 180"
              className="absolute inset-0 w-full h-full drop-shadow-[5px_5px_0_#003366]"
              aria-hidden="true"
            >
              <polygon
                points="90,6 112,38 148,22 146,60 176,82 148,108 162,144 124,142 106,174 82,146 48,164 46,126 10,114 34,86 18,50 56,52 68,18"
                fill="#0058AB"
                stroke="#003366"
                strokeWidth="4"
                strokeLinejoin="round"
              />
            </svg>
            <span className="relative z-10 flex flex-col items-center text-white font-display font-extrabold text-sm leading-tight">
              <Plus className="h-7 w-7 stroke-[3] mb-0.5" />
              <span>New Task!</span>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
