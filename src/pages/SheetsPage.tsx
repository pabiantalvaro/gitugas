import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { BTN_ICON, BTN_PRIMARY } from '../components/ui';
import {
  DIVISIONS,
  STAGE_META,
  type Member,
  type Task,
  type TaskStage,
} from '../data';

type SheetMode = 'person' | 'tasks' | 'division';

interface SheetsPageProps {
  tasks: Task[];
  members: Member[];
  onSelectTask: (task: Task) => void;
  onChangeStage: (taskId: string, stage: TaskStage) => void;
  onAddTask: () => void;
  onEditTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onAddMember: () => void;
  onEditMember: (memberId: string) => void;
  onDeleteMember: (memberId: string) => void;
}

export function SheetsPage({
  tasks,
  members,
  onSelectTask,
  onChangeStage,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onAddMember,
  onEditMember,
  onDeleteMember,
}: SheetsPageProps) {
  const [mode, setMode] = useState<SheetMode>('tasks');
  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members],
  );

  return (
    <section aria-label="Toggleable sheets view" className="pt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-(--ikea-blue-dark)">
          Sheets View
        </h1>

        {/* 3-Way Toggle: By Person / By Tasks / By Division */}
        <div
          role="tablist"
          aria-label="Group sheet view by"
          className="craft-pill rounded-full p-1.5 inline-flex items-center gap-0.5"
        >
          {(
            [
              ['person', 'By Person'],
              ['tasks', 'By Tasks'],
              ['division', 'By Division'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => setMode(id)}
              className={`min-h-9 px-3.5 rounded-full text-xs font-extrabold transition-all whitespace-nowrap ${
                mode === id
                  ? 'bg-(--ikea-blue) text-white border-2 border-(--ikea-blue-dark) shadow-[2px_2px_0_#003366]'
                  : 'text-(--ink) hover:bg-(--bg-yellow-soft) border-2 border-transparent'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="craft-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          {mode === 'tasks' && (
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead className="bg-(--ikea-blue) text-white uppercase text-[11px] font-extrabold tracking-wider">
                <tr>
                  <th className="hidden sm:table-cell py-3 px-2 sm:px-4 border-r border-white/20">Code</th>
                  <th className="py-3 px-2 sm:px-4 border-r border-white/20">Task</th>
                  <th className="hidden sm:table-cell py-3 px-2 sm:px-3 border-r border-white/20">Person</th>
                  <th className="hidden sm:table-cell py-3 px-2 sm:px-3 border-r border-white/20">Division</th>
                  <th className="hidden sm:table-cell py-3 px-2 sm:px-3 border-r border-white/20">Deadline</th>
                  <th className="hidden sm:table-cell py-3 px-2 sm:px-3 border-r border-white/20">Suggested</th>
                  <th className="py-3 px-2 sm:px-3">Stage</th>
                  <th className="py-3 px-2 sm:px-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--ikea-blue-dark)/20">
                {tasks.map((task) => (
                  <tr
                    key={task.id}
                    className="hover:bg-(--bg-yellow-soft)/40 transition-colors"
                  >
                    <td className="hidden sm:table-cell py-2.5 px-2 sm:px-4 mono font-bold border-r border-(--ikea-blue-dark)/15 whitespace-nowrap">
                      {task.code}
                    </td>
                    <td className="py-2.5 px-2 sm:px-4 border-r border-(--ikea-blue-dark)/15">
                      <button
                        type="button"
                        onClick={() => onSelectTask(task)}
                        className="font-bold text-left hover:text-(--ikea-blue) transition-colors"
                      >
                        {task.title}
                      </button>
                      <p className="sm:hidden mono text-[11px] text-(--ink-muted) mt-0.5">
                        {task.code} · {memberMap.get(task.assigneeId)?.name ?? 'unassigned'} · due{' '}
                        {task.dueDateIso.slice(5)}
                      </p>
                    </td>
                    <td className="hidden sm:table-cell py-2.5 px-2 sm:px-3 border-r border-(--ikea-blue-dark)/15 font-semibold whitespace-nowrap">
                      {memberMap.get(task.assigneeId)?.name ?? 'unassigned'}
                    </td>
                    <td className="hidden sm:table-cell py-2.5 px-2 sm:px-3 border-r border-(--ikea-blue-dark)/15 text-(--ikea-blue) font-bold whitespace-nowrap">
                      {task.division}
                    </td>
                    <td className="hidden sm:table-cell py-2.5 px-2 sm:px-3 border-r border-(--ikea-blue-dark)/15 mono whitespace-nowrap">
                      {task.dueDateIso}
                    </td>
                    <td className="hidden sm:table-cell py-2.5 px-2 sm:px-3 border-r border-(--ikea-blue-dark)/15 mono text-amber-800 whitespace-nowrap">
                      {task.suggestedFinishIso}
                    </td>
                    <td className="py-2.5 px-2 sm:px-3">
                      <select
                        value={task.stage}
                        onChange={(e) =>
                          onChangeStage(task.id, e.target.value as TaskStage)
                        }
                        className="rounded-lg border-2 border-(--ikea-blue-dark) px-2 py-1 text-xs font-bold"
                        style={{
                          backgroundColor: STAGE_META[task.stage].bg,
                          color: STAGE_META[task.stage].fg,
                        }}
                      >
                        <option value="TODO">To Do</option>
                        <option value="IN_PROGRESS">Doing</option>
                        <option value="DONE">Done</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-2 sm:px-3">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${task.code}`}
                          onClick={() => onEditTask(task.id)}
                          className={BTN_ICON}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${task.code}`}
                          onClick={() => onDeleteTask(task.id)}
                          className={BTN_ICON}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-(--status-red)" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {mode === 'person' && (
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead className="bg-(--ikea-blue) text-white uppercase text-[11px] font-extrabold tracking-wider">
                <tr>
                  <th className="py-3 px-2 sm:px-4 border-r border-white/20">Member</th>
                  <th className="hidden sm:table-cell py-3 px-2 sm:px-3 border-r border-white/20">Division</th>
                  <th className="py-3 px-2 sm:px-3 border-r border-white/20 text-right">
                    Tasks
                  </th>
                  <th className="hidden sm:table-cell py-3 px-2 sm:px-3 border-r border-white/20 text-right">
                    Active Hours
                  </th>
                  <th className="py-3 px-2 sm:px-3 border-r border-white/20 text-right">
                    Completion
                  </th>
                  <th className="py-3 px-2 sm:px-4">Status</th>
                  <th className="py-3 px-2 sm:px-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--ikea-blue-dark)/20">
                {members.map((m) => {
                  const list = tasks.filter((t) => t.assigneeId === m.id);
                  const done = list.filter((t) => t.stage === 'DONE').length;
                  const pct =
                    list.length > 0
                      ? Math.round((done / list.length) * 100)
                      : 0;
                  const activeHrs = list
                    .filter((t) => t.stage !== 'DONE')
                    .reduce((s, t) => s + t.hours, 0);
                  const overload =
                    activeHrs > m.capacityHours ||
                    list.some((t) => t.isBlocker && t.stage !== 'DONE');
                  return (
                    <tr
                      key={m.id}
                      className="hover:bg-(--bg-yellow-soft)/40"
                    >
                      <td className="py-3 px-2 sm:px-4 font-extrabold border-r border-(--ikea-blue-dark)/15">
                        {m.name}
                        <p className="sm:hidden mono text-[11px] font-semibold text-(--ink-muted)">
                          {m.division} · {activeHrs}/{m.capacityHours}h
                        </p>
                      </td>
                      <td className="hidden sm:table-cell py-3 px-2 sm:px-3 border-r border-(--ikea-blue-dark)/15 text-(--ikea-blue) font-bold">
                        {m.division}
                      </td>
                      <td className="py-3 px-2 sm:px-3 border-r border-(--ikea-blue-dark)/15 text-right mono font-bold">
                        {done}/{list.length}
                      </td>
                      <td className="hidden sm:table-cell py-3 px-2 sm:px-3 border-r border-(--ikea-blue-dark)/15 text-right mono">
                        {activeHrs} / {m.capacityHours}h
                      </td>
                      <td className="py-3 px-2 sm:px-3 border-r border-(--ikea-blue-dark)/15 text-right mono font-extrabold">
                        {pct}%
                      </td>
                      <td className="py-3 px-2 sm:px-4">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold border border-(--ikea-blue-dark)"
                          style={{
                            backgroundColor: overload
                              ? 'var(--status-red-bg)'
                              : 'var(--status-green-bg)',
                            color: overload
                              ? 'var(--status-red)'
                              : 'var(--status-green)',
                          }}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor: overload
                                ? 'var(--status-red)'
                                : 'var(--status-green)',
                            }}
                          />
                          {overload ? 'Overload / Blocker' : 'On Track'}
                        </span>
                      </td>
                      <td className="py-3 px-2 sm:px-3">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${m.name}`}
                          onClick={() => onEditMember(m.id)}
                          className={BTN_ICON}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${m.name}`}
                          onClick={() => onDeleteMember(m.id)}
                          className={BTN_ICON}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-(--status-red)" />
                        </button>
                      </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {mode === 'division' && (
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead className="bg-(--ikea-blue) text-white uppercase text-[11px] font-extrabold tracking-wider">
                <tr>
                  <th className="py-3 px-2 sm:px-4 border-r border-white/20">Division</th>
                  <th className="hidden sm:table-cell py-3 px-2 sm:px-3 border-r border-white/20 text-right">
                    Members
                  </th>
                  <th className="py-3 px-2 sm:px-3 border-r border-white/20 text-right">
                    Tasks Done
                  </th>
                  <th className="py-3 px-2 sm:px-3 border-r border-white/20 text-right">
                    Open Blockers
                  </th>
                  <th className="py-3 px-2 sm:px-4 text-right">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--ikea-blue-dark)/20">
                {DIVISIONS.map((div) => {
                  const divTasks = tasks.filter((t) => t.division === div);
                  const divMembers = members.filter((m) => m.division === div);
                  const done = divTasks.filter((t) => t.stage === 'DONE').length;
                  const blockers = divTasks.filter(
                    (t) => t.isBlocker && t.stage !== 'DONE',
                  ).length;
                  const pct =
                    divTasks.length > 0
                      ? Math.round((done / divTasks.length) * 100)
                      : 0;
                  return (
                    <tr
                      key={div}
                      className="hover:bg-(--bg-yellow-soft)/40"
                    >
                      <td className="py-3 px-2 sm:px-4 font-extrabold uppercase tracking-wide text-(--ikea-blue) border-r border-(--ikea-blue-dark)/15">
                        {div}
                      </td>
                      <td className="hidden sm:table-cell py-3 px-2 sm:px-3 border-r border-(--ikea-blue-dark)/15 text-right mono font-bold">
                        {divMembers.length}
                      </td>
                      <td className="py-3 px-2 sm:px-3 border-r border-(--ikea-blue-dark)/15 text-right mono font-bold">
                        {done}/{divTasks.length}
                      </td>
                      <td className="py-3 px-2 sm:px-3 border-r border-(--ikea-blue-dark)/15 text-right mono font-bold">
                        {blockers > 0 ? (
                          <span className="text-(--status-red)">{blockers}</span>
                        ) : (
                          '0'
                        )}
                      </td>
                      <td className="py-3 px-2 sm:px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <div className="w-10 sm:w-24 h-2.5 rounded-full bg-white border border-(--ikea-blue-dark) overflow-hidden">
                            <div
                              className="h-full bg-(--ikea-blue)"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="mono font-extrabold w-10">
                            {pct}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {mode !== 'division' && (
        <div className="flex justify-end text-xs">
          <button
            type="button"
            onClick={mode === 'tasks' ? onAddTask : onAddMember}
            className={BTN_PRIMARY}
          >
            <Plus className="h-4 w-4" />
            {mode === 'tasks' ? 'Add Task' : 'Add Member'}
          </button>
        </div>
      )}
    </section>
  );
}
