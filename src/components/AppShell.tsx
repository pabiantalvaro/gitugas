import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ChevronDown,
  FolderPlus,
  Pencil,
  Plus,
  RotateCcw,
  User,
  Zap,
} from 'lucide-react';
import type { TeamProject } from '../data';

export type PageRoute = 'members' | 'tasks' | 'calendar' | 'sheets';

interface AppShellProps {
  currentPage: PageRoute;
  projects: TeamProject[];
  activeProjectId: string;
  doneCount: number;
  totalCount: number;
  onNavigate: (page: PageRoute) => void;
  onSelectProject: (projectId: string) => void;
  onOpenNewTask: () => void;
  onResetDemo: () => void;
  onNewProject: () => void;
  onEditProject: () => void;
  children: ReactNode;
}

const NAV_TABS: Array<{ id: PageRoute; label: string }> = [
  { id: 'members', label: 'Members' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'sheets', label: 'Sheets' },
];

export function AppShell({
  currentPage,
  projects,
  activeProjectId,
  doneCount,
  totalCount,
  onNavigate,
  onSelectProject,
  onOpenNewTask,
  onResetDemo,
  onNewProject,
  onEditProject,
  children,
}: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const progressPct =
    totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col pb-28">
      {/* Persistent Top Bar matching wireframes */}
      <header className="sticky top-0 z-30 px-4 sm:px-6 pt-4 pb-3 app-header">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3">
          {/* Left: giTugas wordmark + pill nav switcher */}
          <div className="contents sm:flex sm:flex-wrap sm:items-center sm:gap-5">
            <button
              type="button"
              onClick={() => onNavigate('members')}
              className="order-1 font-display text-2xl font-extrabold tracking-tight text-(--ink) hover:scale-[1.03] transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ikea-blue-dark) rounded-lg"
            >
              gi<span className="text-(--ikea-blue)">Tugas</span>
            </button>

            <nav
              aria-label="Primary navigation"
              className="order-3 w-full justify-between sm:w-auto craft-pill rounded-full p-1.5 inline-flex items-center gap-0.5"
            >
              {NAV_TABS.map((tab) => {
                const active = currentPage === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onNavigate(tab.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`min-h-9 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ikea-blue-dark) ${
                      active
                        ? 'bg-(--ikea-blue) text-white border-2 border-(--ikea-blue-dark) shadow-[2px_2px_0_#003366]'
                        : 'text-(--ink) hover:bg-(--bg-yellow-soft) border-2 border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Projects dropdown + Profile/Action circle button */}
          <div className="order-2 ml-auto flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <label
                htmlFor="team-project-select"
                className="hidden sm:inline text-xs font-extrabold uppercase tracking-wider text-(--ikea-blue-dark)"
              >
                Projects
              </label>
              <div className="relative">
                <select
                  id="team-project-select"
                  value={activeProjectId}
                  onChange={(e) => onSelectProject(e.target.value)}
                  className="max-w-44 sm:max-w-none truncate appearance-none craft-pill rounded-full pl-3.5 pr-8 py-2 min-h-10 text-xs sm:text-sm font-bold text-(--ink) cursor-pointer focus-visible:outline-2 focus-visible:outline-(--ikea-blue-dark)"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-(--ikea-blue-dark)"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Workspace actions"
                aria-expanded={menuOpen}
                className="h-10 w-10 rounded-full bg-(--ikea-blue) hover:bg-(--ikea-blue-hover) text-white border-[2.5px] border-(--ikea-blue-dark) shadow-[2px_2px_0_#003366] inline-flex items-center justify-center transition-transform active:translate-y-0.5"
              >
                <User className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+10px)] z-50 w-52 craft-card rounded-2xl p-2 space-y-1"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenNewTask();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-(--ink) hover:bg-(--bg-yellow-soft) text-left"
                  >
                    <Plus className="h-4 w-4 text-(--ikea-blue)" />
                    <span>New Task</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNewProject();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-(--ink) hover:bg-(--bg-yellow-soft) text-left"
                  >
                    <FolderPlus className="h-4 w-4 text-(--ikea-blue)" />
                    <span>New Project</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEditProject();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-(--ink) hover:bg-(--bg-yellow-soft) text-left"
                  >
                    <Pencil className="h-4 w-4 text-(--ikea-blue)" />
                    <span>Edit Project</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onResetDemo();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-(--status-red) hover:bg-(--status-red-bg) text-left"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset Demo Data</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Active Page Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 pt-3">
        {children}
      </main>

      {/* Persistent Floating Bottom Progress Bar with Lightning Bolt Marker */}
      <div className="progress-fade" aria-hidden="true" />
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[min(640px,calc(100vw-2rem))]">
        <div
          className="craft-pill rounded-full px-4 sm:px-5 py-2 flex items-center gap-3.5"
          role="region"
          aria-label="Overall project progress"
        >
          <span className="mono text-sm sm:text-base font-extrabold text-(--ikea-blue-dark) w-11 shrink-0">
            {progressPct}%
          </span>

          <div className="relative flex-1 h-4 rounded-full bg-white border-2 border-(--ikea-blue-dark) overflow-visible">
            <div
              className="h-full rounded-full bg-(--ikea-blue) transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
            {/* Playful Lightning Bolt Marker riding at tip */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-8 w-8 rounded-full bg-(--bg-yellow) border-2 border-(--ikea-blue-dark) shadow-[2px_2px_0_#003366] flex items-center justify-center transition-all duration-500 ease-out"
              style={{ left: `${Math.max(4, Math.min(96, progressPct))}%` }}
              aria-hidden="true"
            >
              <Zap className="h-4 w-4 fill-(--ikea-blue) text-(--ikea-blue-dark)" />
            </div>
          </div>

          <span className="mono text-xs font-bold text-(--ink-muted) shrink-0">
            {doneCount}/{totalCount}
            <span className="hidden sm:inline"> done</span>
          </span>
        </div>
      </div>
    </div>
  );
}
