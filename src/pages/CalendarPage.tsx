import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Plus,
  Zap,
} from 'lucide-react';
import { BTN, BTN_ICON, BTN_PRIMARY } from '../components/ui';
import { STAGE_META, type Member, type Task } from '../data';
import { toIso, todayIso } from '../date';

interface CalendarPageProps {
  tasks: Task[];
  members: Member[];
  onSelectTask: (task: Task) => void;
  onAddTask: (dueIso: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function TaskChip({ task, kind }: { task: Task; kind: 'deadline' | 'suggested' }) {
  const isDone = task.stage === 'DONE';
  const Icon = isDone ? CheckCircle2 : kind === 'deadline' ? Flag : Zap;
  const label = kind === 'deadline' ? 'Deadline' : 'Suggested Finish';
  const tone = isDone
    ? 'bg-(--status-green-bg) text-green-800 border-(--status-green)'
    : kind === 'deadline'
      ? 'bg-(--ikea-blue) text-white border-(--ikea-blue)'
      : 'bg-amber-300 text-slate-950 border-(--ikea-blue-dark)';

  return (
    <span
      className={`inline-flex items-center gap-0.5 px-1 sm:px-1.5 py-0.5 rounded border text-[10px] font-bold max-w-full ${tone}`}
      title={`${label}${isDone ? ' (done)' : ''}: ${task.title}`}
    >
      <Icon className="h-2.5 w-2.5 shrink-0 hidden sm:inline" />
      {/* Phone cells are too narrow for the prefix: show the number only */}
      <span className="sm:hidden">{task.code.replace('GT-', '')}</span>
      <span className="hidden sm:inline">{task.code}</span>
    </span>
  );
}

export function CalendarPage({
  tasks,
  members,
  onSelectTask,
  onAddTask,
}: CalendarPageProps) {
  const today = todayIso();
  const [selectedIso, setSelectedIso] = useState(today);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members],
  );

  const cells = useMemo(() => {
    const offset = month.getDay();
    const count = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0,
    ).getDate();
    const blanks = Array.from({ length: offset }, () => null);
    const days = Array.from({ length: count }, (_, i) => i + 1);
    const trailing = (7 - ((offset + count) % 7)) % 7;
    return [...blanks, ...days, ...Array.from({ length: trailing }, () => null)];
  }, [month]);

  /** Move to another month and select its first day. */
  const showMonth = (next: Date) => {
    setMonth(next);
    setSelectedIso(toIso(next));
  };
  const shiftMonth = (by: number) =>
    showMonth(new Date(month.getFullYear(), month.getMonth() + by, 1));

  const selectedDayTasks = useMemo(() => {
    return {
      deadlines: tasks.filter((t) => t.dueDateIso === selectedIso),
      suggested: tasks.filter((t) => t.suggestedFinishIso === selectedIso),
    };
  }, [tasks, selectedIso]);

  return (
    <section aria-label="Deadline and suggested finish calendar" className="pt-4 space-y-5">
      {/* Legend + Month title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-(--ikea-blue-dark) flex items-center gap-2.5">
          <CalendarDays className="h-7 w-7 text-(--ikea-blue)" />
          <span>
            {month.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
          </span>
        </h1>

        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => shiftMonth(-1)}
            className={BTN_ICON}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const now = new Date();
              setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
              setSelectedIso(today);
            }}
            className={BTN}
          >
            Today
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => shiftMonth(1)}
            className={BTN_ICON}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="craft-pill rounded-full px-3 py-1 inline-flex items-center gap-1.5 hatch-deadline">
            <Flag className="h-3.5 w-3.5 text-(--ikea-blue)" />
            Deadline
          </span>
          <span className="craft-pill rounded-full px-3 py-1 inline-flex items-center gap-1.5 hatch-suggested">
            <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-700" />
            Suggested Finish
          </span>
          <span className="craft-pill rounded-full px-3 py-1 inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-(--status-green)" />
            Done
          </span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="craft-card rounded-2xl overflow-hidden">
        <div className="grid grid-cols-7 bg-(--ikea-blue) text-white border-b-[2.5px] border-(--ikea-blue-dark)">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="py-2.5 text-center text-xs sm:text-sm font-extrabold uppercase tracking-wider border-r border-white/20 last:border-r-0"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((day, idx) => {
            if (day === null) {
              return (
                <div
                  key={`blank-${idx}`}
                  className="min-h-16 sm:min-h-24 bg-(--bg-yellow-soft)/35 border-r border-b border-(--ikea-blue-dark)/25"
                />
              );
            }

            const iso = toIso(
              new Date(month.getFullYear(), month.getMonth(), day),
            );
            const dueTasks = tasks.filter((t) => t.dueDateIso === iso);
            const suggestedTasks = tasks.filter(
              (t) => t.suggestedFinishIso === iso,
            );
            const isSelected = selectedIso === iso;
            // Finished work no longer hatches the day as pending.
            const hasDue = dueTasks.some((t) => t.stage !== 'DONE');
            const hasSug = suggestedTasks.some((t) => t.stage !== 'DONE');

            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedIso(iso)}
                className={`min-h-16 sm:min-h-24 p-1.5 sm:p-2 border-r border-b border-(--ikea-blue-dark)/25 text-left flex flex-col justify-between transition-colors ${
                  isSelected
                    ? 'ring-2 ring-inset ring-(--ikea-blue) bg-(--ikea-blue-soft)'
                    : hasDue
                      ? 'hatch-deadline hover:bg-(--ikea-blue-soft)/60'
                      : hasSug
                        ? 'hatch-suggested hover:bg-amber-100/70'
                        : 'bg-(--surface-cream) hover:bg-(--bg-yellow-soft)/50'
                }`}
              >
                <span
                  className={`mono text-xs sm:text-sm font-extrabold inline-flex h-6 w-6 items-center justify-center rounded-full ${
                    iso === today
                      ? 'bg-(--status-red) text-white'
                      : isSelected
                        ? 'bg-(--ikea-blue) text-white'
                        : 'text-(--ink)'
                  }`}
                >
                  {day}
                </span>

                <div className="flex flex-wrap gap-1 mt-1">
                  {dueTasks.map((t) => (
                    <TaskChip key={`d-${t.id}`} task={t} kind="deadline" />
                  ))}
                  {suggestedTasks.map((t) => (
                    <TaskChip key={`s-${t.id}`} task={t} kind="suggested" />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end text-xs">
        <button
          type="button"
          onClick={() => onAddTask(selectedIso)}
          className={BTN_PRIMARY}
        >
          <Plus className="h-4 w-4" /> Add task on {selectedIso}
        </button>
      </div>

      {/* Selected Day Agenda Card */}
      <div className="craft-card rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-2.5">
          <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-(--ikea-blue) flex items-center gap-1.5">
            <Flag className="h-4 w-4" />
            <span>Hard Deadlines · {selectedIso}</span>
          </h2>
          {selectedDayTasks.deadlines.length === 0 ? (
            <p className="text-xs text-(--ink-muted)">
              No deadlines on this date.
            </p>
          ) : (
            selectedDayTasks.deadlines.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTask(t)}
                className="w-full text-left rounded-xl border-2 border-(--ikea-blue-dark) bg-white p-3 hover:bg-(--ikea-blue-soft) transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold truncate">{t.title}</p>
                  <p className="text-[11px] text-(--ink-muted) mono">
                    {t.code} · {memberMap.get(t.assigneeId)?.name ?? 'unassigned'}
                  </p>
                </div>
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-(--ikea-blue-dark) shrink-0"
                  style={{
                    backgroundColor: STAGE_META[t.stage].bg,
                    color: STAGE_META[t.stage].fg,
                  }}
                >
                  {STAGE_META[t.stage].label}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="space-y-2.5">
          <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
            <Zap className="h-4 w-4 fill-amber-400" />
            <span>Suggested Finish · {selectedIso}</span>
          </h2>
          {selectedDayTasks.suggested.length === 0 ? (
            <p className="text-xs text-(--ink-muted)">
              No suggested finishes scheduled on this date.
            </p>
          ) : (
            selectedDayTasks.suggested.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTask(t)}
                className="w-full text-left rounded-xl border-2 border-(--ikea-blue-dark) bg-amber-50 p-3 hover:bg-amber-100 transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold truncate">{t.title}</p>
                  <p className="text-[11px] text-(--ink-muted) mono">
                    {t.code} · real deadline {t.dueDateIso.slice(5)}
                  </p>
                </div>
                <span className="mono text-[11px] font-bold text-amber-800 shrink-0">
                  {t.hours}h
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
