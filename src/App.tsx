import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { AppShell, type PageRoute } from './components/AppShell';
import {
  SEED_PROJECTS,
  STAGE_META,
  type Division,
  type Member,
  type Priority,
  type Task,
  type TaskStage,
  type TeamProject,
} from './data';
import { CalendarPage } from './pages/CalendarPage';
import { MembersPage } from './pages/MembersPage';
import { SheetsPage } from './pages/SheetsPage';
import { TaskBoardPage } from './pages/TaskBoardPage';

const STORAGE_KEY = 'gitugas_ikea_v2';

const NOTE_COLORS = ['#FFFDF2', '#DBEAFE', '#DCFCE7', '#FEF9C3', '#FEE2E2'];
const PIN_COLORS = ['#DC2626', '#0058AB', '#16A34A', '#F59E0B'];
const TILTS = [-2.0, 1.5, -1.2, 2.0, -1.6, 1.2];

function loadProjects(): TeamProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TeamProject[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }
  return SEED_PROJECTS;
}

export function App() {
  const [projects, setProjects] = useState<TeamProject[]>(() => loadProjects());
  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => loadProjects()[0]!.id,
  );
  const [page, setPage] = useState<PageRoute>('members');
  const [toast, setToast] = useState<string | null>(null);

  // Selected Member / Task modals
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  const memberDialogRef = useRef<HTMLDialogElement>(null);
  const taskDialogRef = useRef<HTMLDialogElement>(null);
  const addDialogRef = useRef<HTMLDialogElement>(null);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0]!,
    [projects, activeProjectId],
  );

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assigneeId: activeProject.members[0]?.id ?? '',
    priority: 'MEDIUM' as Priority,
    hours: 4,
    dueDateIso: '2026-12-25',
    suggestedFinishIso: '2026-12-23',
    isBlocker: false,
  });

  // Each tab starts at the top instead of inheriting the last scroll offset.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // ignore
    }
  }, [projects]);

  useEffect(() => {
    const d = memberDialogRef.current;
    if (!d) return;
    if (selectedMemberId && !d.open) d.showModal();
    if (!selectedMemberId && d.open) d.close();
  }, [selectedMemberId]);

  useEffect(() => {
    const d = taskDialogRef.current;
    if (!d) return;
    if (selectedTaskId && !d.open) d.showModal();
    if (!selectedTaskId && d.open) d.close();
  }, [selectedTaskId]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const selectedMember: Member | null = useMemo(
    () =>
      activeProject.members.find((m) => m.id === selectedMemberId) ?? null,
    [activeProject, selectedMemberId],
  );

  const selectedTask: Task | null = useMemo(
    () => activeProject.tasks.find((t) => t.id === selectedTaskId) ?? null,
    [activeProject, selectedTaskId],
  );

  const doneCount = useMemo(
    () => activeProject.tasks.filter((t) => t.stage === 'DONE').length,
    [activeProject],
  );

  const updateActiveTasks = (updater: (tasks: Task[]) => Task[]) => {
    setProjects((prev) =>
      prev.map((proj) =>
        proj.id === activeProject.id
          ? { ...proj, tasks: updater(proj.tasks) }
          : proj,
      ),
    );
  };

  const handleChangeStage = (taskId: string, nextStage: TaskStage) => {
    updateActiveTasks((tasks) =>
      tasks.map((t) => (t.id === taskId ? { ...t, stage: nextStage } : t)),
    );
    showToast(`Moved to ${STAGE_META[nextStage].label}`);
  };

  const handleReassign = (taskId: string, assigneeId: string) => {
    const member = activeProject.members.find((m) => m.id === assigneeId);
    updateActiveTasks((tasks) =>
      tasks.map((t) =>
        t.id === taskId
          ? { ...t, assigneeId, division: member?.division ?? t.division }
          : t,
      ),
    );
  };

  const handleToggleBlocker = (taskId: string) => {
    updateActiveTasks((tasks) =>
      tasks.map((t) =>
        t.id === taskId ? { ...t, isBlocker: !t.isBlocker } : t,
      ),
    );
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !commentText.trim()) return;
    const author =
      activeProject.members.find((m) => m.id === selectedTask.assigneeId)
        ?.name ?? 'team';
    const text = commentText.trim();
    updateActiveTasks((tasks) =>
      tasks.map((t) =>
        t.id === selectedTask.id
          ? {
              ...t,
              comments: [
                ...t.comments,
                { id: `c-${Date.now()}`, author, text, ts: 'Just now' },
              ],
            }
          : t,
      ),
    );
    setCommentText('');
  };

  const openNewTaskModal = () => {
    setNewTask({
      title: '',
      description: '',
      assigneeId: activeProject.members[0]?.id ?? '',
      priority: 'MEDIUM',
      hours: 4,
      dueDateIso: '2026-12-25',
      suggestedFinishIso: '2026-12-23',
      isBlocker: false,
    });
    addDialogRef.current?.showModal();
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    const assignee = activeProject.members.find(
      (m) => m.id === newTask.assigneeId,
    );
    const idx = activeProject.tasks.length;
    const created: Task = {
      id: `t-${Date.now()}`,
      code: `GT-${101 + idx}`,
      title: newTask.title.trim(),
      description: newTask.description.trim() || 'New task added to the board.',
      assigneeId: newTask.assigneeId,
      division: (assignee?.division ?? 'code') as Division,
      stage: 'TODO',
      priority: newTask.priority,
      hours: Math.max(1, Number(newTask.hours) || 2),
      dueDateIso: newTask.dueDateIso || '2026-12-25',
      suggestedFinishIso: newTask.suggestedFinishIso || '2026-12-23',
      isBlocker: newTask.isBlocker,
      noteColor: NOTE_COLORS[idx % NOTE_COLORS.length]!,
      pinColor: PIN_COLORS[idx % PIN_COLORS.length]!,
      tilt: TILTS[idx % TILTS.length]!,
      comments: [],
    };
    updateActiveTasks((tasks) => [...tasks, created]);
    addDialogRef.current?.close();
    showToast(`${created.code} pinned to board!`);
  };

  const handleResetDemo = () => {
    setProjects(SEED_PROJECTS);
    setActiveProjectId(SEED_PROJECTS[0]!.id);
    setSelectedMemberId(null);
    setSelectedTaskId(null);
    showToast('Demo data reset!');
  };

  return (
    <AppShell
      currentPage={page}
      projects={projects}
      activeProjectId={activeProject.id}
      doneCount={doneCount}
      totalCount={activeProject.tasks.length}
      onNavigate={setPage}
      onSelectProject={(id) => {
        setSelectedMemberId(null);
        setSelectedTaskId(null);
        setActiveProjectId(id);
      }}
      onOpenNewTask={openNewTaskModal}
      onResetDemo={handleResetDemo}
    >
      {page === 'members' && (
        <MembersPage
          members={activeProject.members}
          tasks={activeProject.tasks}
          onSelectMember={(m) => setSelectedMemberId(m.id)}
        />
      )}

      {page === 'tasks' && (
        <TaskBoardPage
          tasks={activeProject.tasks}
          members={activeProject.members}
          onSelectTask={(t) => setSelectedTaskId(t.id)}
          onCycleStage={handleChangeStage}
          onOpenNewTask={openNewTaskModal}
        />
      )}

      {page === 'calendar' && (
        <CalendarPage
          tasks={activeProject.tasks}
          members={activeProject.members}
          onSelectTask={(t) => setSelectedTaskId(t.id)}
        />
      )}

      {page === 'sheets' && (
        <SheetsPage
          tasks={activeProject.tasks}
          members={activeProject.members}
          onSelectTask={(t) => setSelectedTaskId(t.id)}
          onChangeStage={handleChangeStage}
        />
      )}

      {/* Member Detail Modal */}
      <dialog
        ref={memberDialogRef}
        onClose={() => setSelectedMemberId(null)}
        onClick={(e) => {
          if (e.target === memberDialogRef.current) setSelectedMemberId(null);
        }}
        className="m-auto w-[min(480px,calc(100vw-2rem))] craft-card rounded-2xl p-0 text-(--ink)"
      >
        {selectedMember && (
          <div>
            <div className="flex items-center justify-between px-5 py-4 bg-(--ikea-blue) text-white border-b-[2.5px] border-(--ikea-blue-dark)">
              <div>
                <h2 className="font-display text-lg font-extrabold">
                  {selectedMember.name}
                </h2>
                <p className="text-xs font-semibold opacity-90">
                  {selectedMember.division} · {selectedMember.roleLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMemberId(null)}
                aria-label="Close member detail"
                className="h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 inline-flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-2.5 max-h-[60dvh] overflow-y-auto">
              {activeProject.tasks
                .filter((t) => t.assigneeId === selectedMember.id)
                .map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => {
                      setSelectedMemberId(null);
                      setSelectedTaskId(task.id);
                    }}
                    className="w-full text-left rounded-xl border-2 border-(--ikea-blue-dark) bg-white p-3 hover:bg-(--bg-yellow-soft) transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold truncate">
                        {task.title}
                      </p>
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
          </div>
        )}
      </dialog>

      {/* Task Detail Modal */}
      <dialog
        ref={taskDialogRef}
        onClose={() => setSelectedTaskId(null)}
        onClick={(e) => {
          if (e.target === taskDialogRef.current) setSelectedTaskId(null);
        }}
        className="m-auto w-[min(520px,calc(100vw-2rem))] craft-card rounded-2xl p-0 text-(--ink)"
      >
        {selectedTask && (
          <div>
            <div className="flex items-start justify-between gap-3 px-5 py-4 bg-(--ikea-blue) text-white border-b-[2.5px] border-(--ikea-blue-dark)">
              <div>
                <span className="mono text-[11px] font-bold opacity-85">
                  {selectedTask.code} · {selectedTask.division}
                </span>
                <h2 className="font-display text-base font-extrabold mt-0.5">
                  {selectedTask.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTaskId(null)}
                aria-label="Close task detail"
                className="h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 inline-flex items-center justify-center shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-sm text-(--ink-muted) leading-relaxed">
                {selectedTask.description}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-extrabold">Assignee</span>
                  <select
                    value={selectedTask.assigneeId}
                    onChange={(e) =>
                      handleReassign(selectedTask.id, e.target.value)
                    }
                    className="w-full min-h-10 px-2.5 rounded-xl border-2 border-(--ikea-blue-dark) bg-white font-bold"
                  >
                    {activeProject.members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.division})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-extrabold">Stage</span>
                  <select
                    value={selectedTask.stage}
                    onChange={(e) =>
                      handleChangeStage(
                        selectedTask.id,
                        e.target.value as TaskStage,
                      )
                    }
                    className="w-full min-h-10 px-2.5 rounded-xl border-2 border-(--ikea-blue-dark) bg-white font-bold"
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
                  onClick={() => handleToggleBlocker(selectedTask.id)}
                  className="px-3 py-1 rounded-lg font-extrabold border-2 border-(--ikea-blue-dark)"
                  style={{
                    backgroundColor: selectedTask.isBlocker
                      ? 'var(--status-red)'
                      : 'var(--bg-yellow)',
                    color: selectedTask.isBlocker ? '#FFFFFF' : '#0B192C',
                  }}
                >
                  {selectedTask.isBlocker ? 'Remove Blocker' : 'Mark Blocker'}
                </button>
              </div>

              <div className="space-y-2 pt-2 border-t-2 border-dashed border-(--ikea-blue-dark)/20">
                <p className="font-extrabold flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-(--ikea-blue)" />
                  <span>Comments ({selectedTask.comments.length})</span>
                </p>
                {selectedTask.comments.map((c) => (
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
                <form onSubmit={handleAddComment} className="flex gap-2">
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
          </div>
        )}
      </dialog>

      {/* New Task Modal */}
      <dialog
        ref={addDialogRef}
        onClick={(e) => {
          if (e.target === addDialogRef.current) addDialogRef.current?.close();
        }}
        className="m-auto w-[min(460px,calc(100vw-2rem))] craft-card rounded-2xl p-0 text-(--ink)"
      >
        <div className="flex items-center justify-between px-5 py-4 bg-(--ikea-blue) text-white border-b-[2.5px] border-(--ikea-blue-dark)">
          <h2 className="font-display text-base font-extrabold">
            Pin a New Task!
          </h2>
          <button
            type="button"
            onClick={() => addDialogRef.current?.close()}
            aria-label="Close new task modal"
            className="h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 inline-flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleCreateTask} className="p-5 space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="font-extrabold">Task Title *</span>
            <input
              required
              value={newTask.title}
              onChange={(e) =>
                setNewTask((t) => ({ ...t, title: e.target.value }))
              }
              placeholder="e.g. Polish landing page confetti"
              className="w-full min-h-10 px-3 rounded-xl border-2 border-(--ikea-blue-dark) bg-white font-semibold"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-extrabold">Description</span>
            <textarea
              rows={2}
              value={newTask.description}
              onChange={(e) =>
                setNewTask((t) => ({ ...t, description: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl border-2 border-(--ikea-blue-dark) bg-white"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-extrabold">Assignee</span>
              <select
                value={newTask.assigneeId}
                onChange={(e) =>
                  setNewTask((t) => ({ ...t, assigneeId: e.target.value }))
                }
                className="w-full min-h-10 px-2.5 rounded-xl border-2 border-(--ikea-blue-dark) bg-white font-semibold"
              >
                {activeProject.members.map((m) => (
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
                value={newTask.hours}
                onChange={(e) =>
                  setNewTask((t) => ({ ...t, hours: Number(e.target.value) }))
                }
                className="w-full min-h-10 px-3 rounded-xl border-2 border-(--ikea-blue-dark) bg-white mono font-bold"
              />
            </label>
            <label className="space-y-1">
              <span className="font-extrabold">Deadline</span>
              <input
                type="date"
                value={newTask.dueDateIso}
                onChange={(e) =>
                  setNewTask((t) => ({ ...t, dueDateIso: e.target.value }))
                }
                className="w-full min-h-10 px-2.5 rounded-xl border-2 border-(--ikea-blue-dark) bg-white mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-extrabold">Suggested Finish</span>
              <input
                type="date"
                value={newTask.suggestedFinishIso}
                onChange={(e) =>
                  setNewTask((t) => ({
                    ...t,
                    suggestedFinishIso: e.target.value,
                  }))
                }
                className="w-full min-h-10 px-2.5 rounded-xl border-2 border-(--ikea-blue-dark) bg-white mono"
              />
            </label>
          </div>
          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={newTask.isBlocker}
              onChange={(e) =>
                setNewTask((t) => ({ ...t, isBlocker: e.target.checked }))
              }
            />
            <span className="font-extrabold">Mark as Blocker</span>
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => addDialogRef.current?.close()}
              className="min-h-10 px-4 rounded-xl border-2 border-(--ikea-blue-dark) bg-white font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-10 px-5 rounded-xl bg-(--ikea-blue) text-white border-2 border-(--ikea-blue-dark) shadow-[2px_2px_0_#003366] font-extrabold"
            >
              Pin Task!
            </button>
          </div>
        </form>
      </dialog>

      {/* Playful Toast */}
      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-24 z-50 craft-pill rounded-full px-4 py-2 text-xs font-extrabold text-(--ikea-blue-dark)"
        >
          {toast}
        </div>
      )}
    </AppShell>
  );
}
