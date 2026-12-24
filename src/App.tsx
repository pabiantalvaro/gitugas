import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Columns3,
  LayoutList,
  MessageSquare,
  Moon,
  Plus,
  RotateCcw,
  Scale,
  Search,
  Send,
  Sun,
  Users,
  X,
} from 'lucide-react';
import {
  SEED_ACTIVITIES,
  SEED_MEMBERS,
  SEED_TASKS,
  STAGES,
  type ActivityLog,
  type Priority,
  type Task,
  type TaskStage,
} from './data';

type NavTab = 'board' | 'workload' | 'activity';

const STORAGE_KEY = 'bagikerja_v1';

interface WorkspaceState {
  tasks: Task[];
  activities: ActivityLog[];
}

function loadState(): WorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WorkspaceState;
      if (Array.isArray(parsed.tasks) && Array.isArray(parsed.activities)) {
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  return { tasks: SEED_TASKS, activities: SEED_ACTIVITIES };
}

function nowStamp(): string {
  const d = new Date();
  return `24 Des, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function App() {
  const [state, setState] = useState<WorkspaceState>(() => loadState());
  const [tab, setTab] = useState<NavTab>('board');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState<string>('ALL');
  const [blockerOnly, setBlockerOnly] = useState(false);

  // Dialogs
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const detailDialogRef = useRef<HTMLDialogElement>(null);
  const addDialogRef = useRef<HTMLDialogElement>(null);

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assigneeId: SEED_MEMBERS[0]!.id,
    priority: 'SEDANG' as Priority,
    hours: 4,
    dueDate: '25 Des',
    isBlocker: false,
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    const dialog = detailDialogRef.current;
    if (!dialog) return;
    if (selectedTaskId && !dialog.open) dialog.showModal();
    if (!selectedTaskId && dialog.open) dialog.close();
  }, [selectedTaskId]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const memberMap = useMemo(() => {
    const map = new Map(SEED_MEMBERS.map((m) => [m.id, m]));
    return map;
  }, []);

  // Workload computation (active tasks != DONE)
  const memberWorkloads = useMemo(() => {
    return SEED_MEMBERS.map((m) => {
      const activeTasks = state.tasks.filter(
        (t) => t.assigneeId === m.id && t.stage !== 'DONE',
      );
      const allocatedHours = activeTasks.reduce((s, t) => s + t.hours, 0);
      const utilizationPct = Math.round(
        (allocatedHours / m.capacityHours) * 100,
      );
      const status: 'OVERLOAD' | 'OPTIMAL' | 'TERSEDIA' =
        utilizationPct > 100
          ? 'OVERLOAD'
          : utilizationPct >= 70
            ? 'OPTIMAL'
            : 'TERSEDIA';
      return {
        member: m,
        activeTasks,
        allocatedHours,
        utilizationPct,
        status,
      };
    });
  }, [state.tasks]);

  const overloadedMembers = useMemo(
    () => memberWorkloads.filter((w) => w.status === 'OVERLOAD'),
    [memberWorkloads],
  );

  const sprintMetrics = useMemo(() => {
    const total = state.tasks.length;
    const done = state.tasks.filter((t) => t.stage === 'DONE').length;
    const blockers = state.tasks.filter(
      (t) => t.isBlocker && t.stage !== 'DONE',
    ).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, blockers, pct };
  }, [state.tasks]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.tasks.filter((t) => {
      if (memberFilter !== 'ALL' && t.assigneeId !== memberFilter) return false;
      if (blockerOnly && !t.isBlocker) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [state.tasks, search, memberFilter, blockerOnly]);

  const selectedTask = useMemo(
    () => state.tasks.find((t) => t.id === selectedTaskId) ?? null,
    [state.tasks, selectedTaskId],
  );

  const logActivity = (actor: string, action: string, target: string): ActivityLog => ({
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    ts: nowStamp(),
    actor,
    action,
    target,
  });

  const moveTaskStage = (taskId: string, nextStage: TaskStage) => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target || target.stage === nextStage) return;
    const stageLabel = STAGES.find((s) => s.id === nextStage)?.label ?? nextStage;
    const assignee = memberMap.get(target.assigneeId)?.name ?? 'Tim';

    setState((prev) => ({
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, stage: nextStage } : t,
      ),
      activities: [
        logActivity(
          assignee,
          `memindahkan ke ${stageLabel}`,
          `${target.code} · ${target.title}`,
        ),
        ...prev.activities,
      ],
    }));
    showToast(`${target.code} dipindahkan ke ${stageLabel}`);
  };

  const reassignTask = (taskId: string, newMemberId: string) => {
    const target = state.tasks.find((t) => t.id === taskId);
    const nextMember = memberMap.get(newMemberId);
    if (!target || !nextMember || target.assigneeId === newMemberId) return;

    setState((prev) => ({
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, assigneeId: newMemberId } : t,
      ),
      activities: [
        logActivity(
          'Koordinator Tim',
          `mengalihkan ke ${nextMember.name}`,
          `${target.code} · ${target.title}`,
        ),
        ...prev.activities,
      ],
    }));
    showToast(`${target.code} dialihkan ke ${nextMember.name}`);
  };

  const toggleBlocker = (taskId: string) => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target) return;
    const nextVal = !target.isBlocker;
    setState((prev) => ({
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, isBlocker: nextVal } : t,
      ),
      activities: [
        logActivity(
          memberMap.get(target.assigneeId)?.name ?? 'Tim',
          nextVal ? 'menandai Blocker pada' : 'menyelesaikan Blocker pada',
          `${target.code} · ${target.title}`,
        ),
        ...prev.activities,
      ],
    }));
  };

  const handleAutoRebalance = () => {
    const mostOverloaded = [...memberWorkloads]
      .filter((w) => w.status === 'OVERLOAD')
      .sort((a, b) => b.utilizationPct - a.utilizationPct)[0];

    const mostAvailable = [...memberWorkloads].sort(
      (a, b) => a.utilizationPct - b.utilizationPct,
    )[0];

    if (!mostOverloaded || !mostAvailable || mostOverloaded.member.id === mostAvailable.member.id) {
      showToast('Beban kerja tim sudah seimbang.');
      return;
    }

    const movableTask =
      mostOverloaded.activeTasks.find((t) => t.stage === 'TODO') ??
      mostOverloaded.activeTasks[0];

    if (!movableTask) return;
    reassignTask(movableTask.id, mostAvailable.member.id);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !commentText.trim()) return;
    const text = commentText.trim();
    const author = memberMap.get(selectedTask.assigneeId)?.name ?? 'Anggota Tim';
    setState((prev) => ({
      tasks: prev.tasks.map((t) =>
        t.id === selectedTask.id
          ? {
              ...t,
              comments: [
                ...t.comments,
                { id: `c-${Date.now()}`, author, text, ts: nowStamp() },
              ],
            }
          : t,
      ),
      activities: [
        logActivity(
          author,
          'berkomentar pada',
          `${selectedTask.code} · "${text.slice(0, 48)}"`,
        ),
        ...prev.activities,
      ],
    }));
    setCommentText('');
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    const code = `BGK-${101 + state.tasks.length}`;
    const created: Task = {
      id: `t-${Date.now()}`,
      code,
      title: newTask.title.trim(),
      description: newTask.description.trim() || 'Tugas baru sprint aktif.',
      assigneeId: newTask.assigneeId,
      stage: 'TODO',
      priority: newTask.priority,
      hours: Math.max(1, Number(newTask.hours) || 2),
      dueDate: newTask.dueDate.trim() || '25 Des',
      isBlocker: newTask.isBlocker,
      tags: [newTask.priority === 'TINGGI' ? 'Prioritas' : 'Sprint'],
      comments: [],
    };
    setState((prev) => ({
      tasks: [created, ...prev.tasks],
      activities: [
        logActivity(
          memberMap.get(created.assigneeId)?.name ?? 'Tim',
          'membuat tugas baru',
          `${created.code} · ${created.title}`,
        ),
        ...prev.activities,
      ],
    }));
    addDialogRef.current?.close();
    setNewTask({
      title: '',
      description: '',
      assigneeId: SEED_MEMBERS[0]!.id,
      priority: 'SEDANG',
      hours: 4,
      dueDate: '25 Des',
      isBlocker: false,
    });
    showToast(`${created.code} ditambahkan ke papan tugas.`);
  };

  const handleReset = () => {
    setState({ tasks: SEED_TASKS, activities: SEED_ACTIVITIES });
    setSelectedTaskId(null);
    showToast('Data demo gitugas dikembalikan ke awal.');
  };

  const priorityBadge = (p: Priority) => {
    if (p === 'TINGGI')
      return { bg: 'var(--rose-soft)', fg: 'var(--rose)', label: 'Tinggi' };
    if (p === 'SEDANG')
      return { bg: 'var(--amber-soft)', fg: 'var(--amber)', label: 'Sedang' };
    return { bg: 'var(--bg-subtle)', fg: 'var(--ink-secondary)', label: 'Rendah' };
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 card-glass border-x-0 border-t-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-6 min-w-0">
            <button
              type="button"
              onClick={() => setTab('board')}
              className="text-lg font-extrabold tracking-tight whitespace-nowrap"
            >
              gitu<span className="text-(--accent)">gas</span>
            </button>

            <nav className="hidden md:flex items-center gap-1">
              {(
                [
                  ['board', 'Papan Tugas'],
                  ['workload', 'Beban Tim'],
                  ['activity', 'Aktivitas'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`inline-flex items-center gap-1.5 min-h-10 px-3.5 py-1.5 rounded-xl text-sm font-semibold transition-colors ${
                    tab === id
                      ? 'bg-(--accent-soft) text-(--accent)'
                      : 'text-(--ink-secondary) hover:text-(--ink-primary) hover:bg-(--bg-subtle)'
                  }`}
                >
                  <span>{label}</span>
                  {id === 'workload' && overloadedMembers.length > 0 && (
                    <span
                      className="mono text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: 'var(--rose-soft)',
                        color: 'var(--rose)',
                      }}
                    >
                      {overloadedMembers.length}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => addDialogRef.current?.showModal()}
              className="inline-flex items-center gap-1.5 min-h-10 px-3.5 rounded-xl bg-(--accent) hover:bg-(--accent-hover) text-white text-xs font-bold transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Tugas Baru</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center min-h-10 min-w-10 rounded-xl border border-(--border-subtle) bg-(--bg-surface) text-(--ink-secondary) hover:text-(--ink-primary)"
              title="Reset data demo"
              aria-label="Reset data demo"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label="Ganti tema"
              className="inline-flex items-center justify-center min-h-10 min-w-10 rounded-xl border border-(--border-subtle) bg-(--bg-surface) text-(--ink-secondary) hover:text-(--ink-primary)"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden border-t border-(--border-subtle) px-4 py-2 flex items-center gap-1.5">
          {(
            [
              ['board', 'Papan'],
              ['workload', 'Beban Tim'],
              ['activity', 'Aktivitas'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-9 px-3 py-1 rounded-lg text-xs font-semibold ${
                tab === id
                  ? 'bg-(--accent) text-white'
                  : 'bg-(--bg-subtle) text-(--ink-secondary)'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 space-y-6">
        {/* Sprint Summary Strip */}
        <section className="card-glass rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-2.5 py-0.5 rounded-full bg-(--accent-soft) text-(--accent) mono">
                SPRINT #12 · RILIS AKHIR
              </span>
              {sprintMetrics.blockers > 0 && (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold"
                  style={{
                    backgroundColor: 'var(--rose-soft)',
                    color: 'var(--rose)',
                  }}
                >
                  <AlertOctagon className="h-3.5 w-3.5" />
                  {sprintMetrics.blockers} Blocker aktif
                </span>
              )}
              {overloadedMembers.length > 0 && (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold"
                  style={{
                    backgroundColor: 'var(--amber-soft)',
                    color: 'var(--amber)',
                  }}
                >
                  <Users className="h-3.5 w-3.5" />
                  {overloadedMembers.length} anggota overload
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Peluncuran Portal Kampus Digital 2026
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="min-w-44">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-(--ink-secondary)">Progres Sprint</span>
                <span className="mono font-bold">
                  {sprintMetrics.done}/{sprintMetrics.total} ({sprintMetrics.pct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-(--bg-subtle) overflow-hidden">
                <div
                  className="h-full rounded-full bg-(--accent) transition-all duration-300"
                  style={{ width: `${sprintMetrics.pct}%` }}
                />
              </div>
            </div>

            {overloadedMembers.length > 0 && (
              <button
                type="button"
                onClick={handleAutoRebalance}
                className="inline-flex items-center gap-1.5 min-h-10 px-3.5 rounded-xl bg-(--accent) hover:bg-(--accent-hover) text-white text-xs font-bold transition-colors"
              >
                <Scale className="h-4 w-4" />
                <span>Seimbangkan Beban</span>
              </button>
            )}
          </div>
        </section>

        {/* TAB 1: PAPAN TUGAS */}
        {tab === 'board' && (
          <>
            {/* Filter Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-(--ink-secondary)" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari tugas atau kode..."
                    className="w-full min-h-10 pl-9 pr-3 rounded-xl border border-(--border-subtle) bg-(--bg-surface) text-sm"
                  />
                </div>

                <select
                  value={memberFilter}
                  onChange={(e) => setMemberFilter(e.target.value)}
                  className="min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-surface) text-xs font-semibold"
                >
                  <option value="ALL">Semua Anggota</option>
                  {SEED_MEMBERS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setBlockerOnly((b) => !b)}
                  className={`min-h-10 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                    blockerOnly
                      ? 'border-(--rose) bg-(--rose-soft) text-(--rose)'
                      : 'border-(--border-subtle) bg-(--bg-surface) text-(--ink-secondary)'
                  }`}
                >
                  Hanya Blocker
                </button>
              </div>

              <div className="inline-flex p-1 rounded-xl bg-(--bg-subtle) border border-(--border-subtle)">
                <button
                  type="button"
                  onClick={() => setViewMode('kanban')}
                  className={`inline-flex items-center gap-1.5 min-h-8 px-3 rounded-lg text-xs font-semibold ${
                    viewMode === 'kanban'
                      ? 'bg-(--bg-surface) text-(--ink-primary) shadow-xs'
                      : 'text-(--ink-secondary)'
                  }`}
                >
                  <Columns3 className="h-3.5 w-3.5" />
                  <span>Kanban</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`inline-flex items-center gap-1.5 min-h-8 px-3 rounded-lg text-xs font-semibold ${
                    viewMode === 'list'
                      ? 'bg-(--bg-surface) text-(--ink-primary) shadow-xs'
                      : 'text-(--ink-secondary)'
                  }`}
                >
                  <LayoutList className="h-3.5 w-3.5" />
                  <span>Daftar</span>
                </button>
              </div>
            </div>

            {viewMode === 'kanban' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
                {STAGES.map((stage, stageIdx) => {
                  const colTasks = filteredTasks.filter(
                    (t) => t.stage === stage.id,
                  );
                  return (
                    <section
                      key={stage.id}
                      className="card-glass rounded-2xl p-3.5 space-y-3"
                    >
                      <div className="flex items-center justify-between px-1">
                        <h2 className="text-xs font-extrabold uppercase tracking-wider text-(--ink-secondary)">
                          {stage.label}
                        </h2>
                        <span className="mono text-xs font-bold px-2 py-0.5 rounded-full bg-(--bg-subtle) text-(--ink-secondary)">
                          {colTasks.length}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {colTasks.length === 0 ? (
                          <p className="text-xs text-(--ink-secondary) text-center py-8 border border-dashed border-(--border-subtle) rounded-xl">
                            Kosong
                          </p>
                        ) : (
                          colTasks.map((task) => {
                            const p = priorityBadge(task.priority);
                            const assignee = memberMap.get(task.assigneeId);
                            const prevStage = STAGES[stageIdx - 1]?.id;
                            const nextStage = STAGES[stageIdx + 1]?.id;
                            return (
                              <article
                                key={task.id}
                                className="rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-3.5 space-y-2.5 hover:border-(--accent) transition-colors"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="mono text-[11px] font-bold text-(--ink-secondary)">
                                    {task.code}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    {task.isBlocker && (
                                      <span
                                        className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                                        style={{
                                          backgroundColor: 'var(--rose-soft)',
                                          color: 'var(--rose)',
                                        }}
                                      >
                                        Blocker
                                      </span>
                                    )}
                                    <span
                                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                                      style={{
                                        backgroundColor: p.bg,
                                        color: p.fg,
                                      }}
                                    >
                                      {p.label}
                                    </span>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => setSelectedTaskId(task.id)}
                                  className="text-left w-full text-sm font-bold leading-snug hover:text-(--accent) transition-colors"
                                >
                                  {task.title}
                                </button>

                                <div className="flex items-center justify-between pt-2 border-t border-(--border-subtle)">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className="h-6 w-6 rounded-full bg-(--accent-soft) text-(--accent) text-[10px] font-extrabold inline-flex items-center justify-center"
                                      title={assignee?.name}
                                    >
                                      {assignee?.initials}
                                    </span>
                                    <span className="mono text-[11px] text-(--ink-secondary)">
                                      {task.hours}j · {task.dueDate}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1">
                                    {prevStage && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          moveTaskStage(task.id, prevStage)
                                        }
                                        title="Mundurkan tahap"
                                        aria-label="Mundurkan tahap"
                                        className="h-7 w-7 inline-flex items-center justify-center rounded-lg border border-(--border-subtle) hover:bg-(--bg-subtle)"
                                      >
                                        <ArrowLeft className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                    {nextStage && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          moveTaskStage(task.id, nextStage)
                                        }
                                        title="Majukan tahap"
                                        aria-label="Majukan tahap"
                                        className="h-7 w-7 inline-flex items-center justify-center rounded-lg bg-(--accent-soft) text-(--accent) hover:bg-(--accent) hover:text-white transition-colors"
                                      >
                                        <ArrowRight className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </article>
                            );
                          })
                        )}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="card-glass rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-(--bg-subtle) text-[11px] font-bold uppercase tracking-wider text-(--ink-secondary)">
                      <tr>
                        <th className="py-3 px-4">Tugas</th>
                        <th className="py-3 px-3">Penanggung Jawab</th>
                        <th className="py-3 px-3">Tahap</th>
                        <th className="py-3 px-3">Prioritas</th>
                        <th className="py-3 px-4 text-right">Estimasi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-(--border-subtle)">
                      {filteredTasks.map((task) => {
                        const p = priorityBadge(task.priority);
                        return (
                          <tr
                            key={task.id}
                            onClick={() => setSelectedTaskId(task.id)}
                            className="cursor-pointer hover:bg-(--bg-subtle)/50"
                          >
                            <td className="py-3 px-4">
                              <span className="mono text-xs text-(--ink-secondary) mr-2">
                                {task.code}
                              </span>
                              <span className="font-bold">{task.title}</span>
                            </td>
                            <td className="py-3 px-3 text-xs">
                              {memberMap.get(task.assigneeId)?.name}
                            </td>
                            <td className="py-3 px-3 text-xs font-semibold">
                              {STAGES.find((s) => s.id === task.stage)?.label}
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: p.bg, color: p.fg }}
                              >
                                {p.label}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right mono text-xs">
                              {task.hours} jam
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* TAB 2: DETEKTOR BEBAN TIM */}
        {tab === 'workload' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">
                  Detektor Beban Kerja Tim (Real-Time)
                </h2>
                <p className="text-xs text-(--ink-secondary)">
                  Anggota dengan total jam tugas aktif melebihi kapasitas otomatis
                  ditandai Overload.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAutoRebalance}
                className="inline-flex items-center gap-2 min-h-11 px-4 rounded-xl bg-(--accent) hover:bg-(--accent-hover) text-white text-xs font-bold"
              >
                <Scale className="h-4 w-4" />
                <span>Seimbangkan Otomatis</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {memberWorkloads.map(
                ({
                  member,
                  activeTasks,
                  allocatedHours,
                  utilizationPct,
                  status,
                }) => {
                  const barColor =
                    status === 'OVERLOAD'
                      ? 'var(--rose)'
                      : status === 'OPTIMAL'
                        ? 'var(--amber)'
                        : 'var(--emerald)';
                  return (
                    <article
                      key={member.id}
                      className="card-glass rounded-2xl p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="h-10 w-10 rounded-xl bg-(--accent-soft) text-(--accent) font-extrabold text-sm inline-flex items-center justify-center">
                            {member.initials}
                          </span>
                          <div>
                            <h3 className="text-sm font-bold">{member.name}</h3>
                            <p className="text-xs text-(--ink-secondary)">
                              {member.role}
                            </p>
                          </div>
                        </div>

                        <span
                          className="mono text-xs font-bold px-2.5 py-1 rounded-full"
                          style={{
                            backgroundColor:
                              status === 'OVERLOAD'
                                ? 'var(--rose-soft)'
                                : status === 'OPTIMAL'
                                  ? 'var(--amber-soft)'
                                  : 'var(--emerald-soft)',
                            color: barColor,
                          }}
                        >
                          {status} · {utilizationPct}%
                        </span>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mono mb-1.5">
                          <span>Beban Aktif</span>
                          <span className="font-bold">
                            {allocatedHours} / {member.capacityHours} jam
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-(--bg-subtle) overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.min(100, utilizationPct)}%`,
                              backgroundColor: barColor,
                            }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-2 border-t border-(--border-subtle)">
                        {activeTasks.length === 0 ? (
                          <p className="text-xs text-(--ink-secondary)">
                            Tidak ada tugas aktif — siap membantu rekan tim.
                          </p>
                        ) : (
                          activeTasks.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setSelectedTaskId(t.id)}
                              className="w-full flex items-center justify-between gap-2 text-xs rounded-lg px-2.5 py-1.5 hover:bg-(--bg-subtle) text-left"
                            >
                              <span className="truncate font-medium">
                                <span className="mono text-(--ink-secondary) mr-1.5">
                                  {t.code}
                                </span>
                                {t.title}
                              </span>
                              <span className="mono text-(--ink-secondary) shrink-0">
                                {t.hours}j
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    </article>
                  );
                },
              )}
            </div>
          </section>
        )}

        {/* TAB 3: RINGKASAN AKTIVITAS */}
        {tab === 'activity' && (
          <section className="card-glass rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-(--accent)" />
              <h2 className="text-lg font-extrabold">
                Ringkasan Aktivitas Mingguan
              </h2>
            </div>

            <ol className="space-y-3 border-l-2 border-(--border-subtle) ml-2 pl-5">
              {state.activities.map((act) => (
                <li key={act.id} className="relative">
                  <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-(--accent) ring-4 ring-(--bg-surface)" />
                  <p className="text-sm">
                    <strong>{act.actor}</strong>{' '}
                    <span className="text-(--ink-secondary)">{act.action}</span>{' '}
                    <strong className="text-(--ink-primary)">
                      {act.target}
                    </strong>
                  </p>
                  <p className="text-xs mono text-(--ink-secondary) mt-0.5">
                    {act.ts}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        )}
      </main>

      {/* Task Detail Dialog */}
      <dialog
        ref={detailDialogRef}
        onClose={() => setSelectedTaskId(null)}
        onClick={(e) => {
          if (e.target === detailDialogRef.current) setSelectedTaskId(null);
        }}
        className="m-auto w-[min(540px,calc(100vw-2rem))] rounded-2xl border border-(--border-subtle) bg-(--bg-surface) text-(--ink-primary) p-0 shadow-2xl"
      >
        {selectedTask && (
          <div>
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-(--border-subtle)">
              <div>
                <span className="mono text-xs font-bold text-(--accent)">
                  {selectedTask.code}
                </span>
                <h2 className="text-base font-extrabold mt-0.5">
                  {selectedTask.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTaskId(null)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-(--bg-subtle)"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-sm text-(--ink-secondary) leading-relaxed">
                {selectedTask.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-bold text-(--ink-secondary)">
                    Penanggung Jawab
                  </span>
                  <select
                    value={selectedTask.assigneeId}
                    onChange={(e) =>
                      reassignTask(selectedTask.id, e.target.value)
                    }
                    className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
                  >
                    {SEED_MEMBERS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.role})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-bold text-(--ink-secondary)">
                    Tahap
                  </span>
                  <select
                    value={selectedTask.stage}
                    onChange={(e) =>
                      moveTaskStage(
                        selectedTask.id,
                        e.target.value as TaskStage,
                      )
                    }
                    className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
                  >
                    {STAGES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-(--bg-subtle) px-3.5 py-2.5">
                <span className="font-semibold">
                  Status Hambatan (Blocker)
                </span>
                <button
                  type="button"
                  onClick={() => toggleBlocker(selectedTask.id)}
                  className="px-3 py-1.5 rounded-lg font-bold transition-colors"
                  style={
                    selectedTask.isBlocker
                      ? { backgroundColor: 'var(--rose)', color: '#fff' }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--ink-primary)',
                        }
                  }
                >
                  {selectedTask.isBlocker
                    ? 'Hapus Tanda Blocker'
                    : 'Tandai Blocker'}
                </button>
              </div>

              {/* Comments */}
              <div className="space-y-2.5 pt-2 border-t border-(--border-subtle)">
                <p className="font-bold flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-(--accent)" />
                  <span>Diskusi ({selectedTask.comments.length})</span>
                </p>
                {selectedTask.comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-(--bg-subtle) p-3 space-y-0.5"
                  >
                    <div className="flex justify-between text-[11px]">
                      <strong>{c.author}</strong>
                      <span className="mono text-(--ink-secondary)">{c.ts}</span>
                    </div>
                    <p className="text-xs text-(--ink-primary)">{c.text}</p>
                  </div>
                ))}
                <form onSubmit={handleAddComment} className="flex gap-2">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Tulis pembaruan singkat..."
                    className="flex-1 min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
                  />
                  <button
                    type="submit"
                    className="min-h-10 px-3.5 rounded-xl bg-(--accent) text-white font-bold inline-flex items-center gap-1"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </dialog>

      {/* New Task Dialog */}
      <dialog
        ref={addDialogRef}
        onClick={(e) => {
          if (e.target === addDialogRef.current) addDialogRef.current?.close();
        }}
        className="m-auto w-[min(460px,calc(100vw-2rem))] rounded-2xl border border-(--border-subtle) bg-(--bg-surface) text-(--ink-primary) p-0 shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-(--border-subtle)">
          <h2 className="text-base font-bold">Buat Tugas Baru</h2>
          <button
            type="button"
            onClick={() => addDialogRef.current?.close()}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-(--bg-subtle)"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleCreateTask} className="p-5 space-y-3.5 text-xs">
          <label className="block space-y-1">
            <span className="font-semibold">Judul Tugas *</span>
            <input
              required
              value={newTask.title}
              onChange={(e) =>
                setNewTask((t) => ({ ...t, title: e.target.value }))
              }
              placeholder="Contoh: Uji responsivitas di iPhone SE"
              className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-semibold">Deskripsi</span>
            <textarea
              rows={2}
              value={newTask.description}
              onChange={(e) =>
                setNewTask((t) => ({ ...t, description: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-semibold">Anggota</span>
              <select
                value={newTask.assigneeId}
                onChange={(e) =>
                  setNewTask((t) => ({ ...t, assigneeId: e.target.value }))
                }
                className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
              >
                {SEED_MEMBERS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Prioritas</span>
              <select
                value={newTask.priority}
                onChange={(e) =>
                  setNewTask((t) => ({
                    ...t,
                    priority: e.target.value as Priority,
                  }))
                }
                className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
              >
                <option value="TINGGI">Tinggi</option>
                <option value="SEDANG">Sedang</option>
                <option value="RENDAH">Rendah</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Estimasi (Jam)</span>
              <input
                type="number"
                min="1"
                max="40"
                value={newTask.hours}
                onChange={(e) =>
                  setNewTask((t) => ({ ...t, hours: Number(e.target.value) }))
                }
                className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Tenggat</span>
              <input
                value={newTask.dueDate}
                onChange={(e) =>
                  setNewTask((t) => ({ ...t, dueDate: e.target.value }))
                }
                className="w-full min-h-10 px-3 rounded-xl border border-(--border-subtle) bg-(--bg-ground) text-sm"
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
            <span className="font-semibold">Tandai sebagai Blocker</span>
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => addDialogRef.current?.close()}
              className="min-h-10 px-4 rounded-xl border border-(--border-subtle) font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-10 px-5 rounded-xl bg-(--accent) text-white font-bold"
            >
              Simpan Tugas
            </button>
          </div>
        </form>
      </dialog>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-50 card-glass rounded-xl px-4 py-3 text-xs font-semibold border-(--accent-border) flex items-center gap-2 max-w-sm"
        >
          <CheckCircle2 className="h-4 w-4 text-(--accent) shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
