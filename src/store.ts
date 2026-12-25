import { useEffect, useState } from 'react';
import {
  AVATARS,
  CARD_COLORS,
  SEED_PROJECTS,
  type Division,
  type Member,
  type Priority,
  type Task,
  type TaskStage,
  type TeamProject,
} from './data';

const STORAGE_KEY = 'gitugas_ikea_v3';

const NOTE_COLORS = ['#FFFDF2', '#DBEAFE', '#DCFCE7', '#FEF9C3', '#FEE2E2'];
const PIN_COLORS = ['#DC2626', '#0058AB', '#16A34A', '#F59E0B'];
const TILTS = [-2.0, 1.5, -1.2, 2.0, -1.6, 1.2];

export interface TaskInput {
  title: string;
  description: string;
  assigneeId: string;
  priority: Priority;
  hours: number;
  dueDateIso: string;
  suggestedFinishIso: string;
  isBlocker: boolean;
}

export interface MemberInput {
  name: string;
  division: Division;
  roleLabel: string;
  capacityHours: number;
  avatar: string;
}

/** Older saves picked avatar and card colour by position: pin them down. */
function migrate(projects: TeamProject[]): TeamProject[] {
  return projects.map((p) => ({
    ...p,
    members: p.members.map((m, i) => ({
      ...m,
      avatar: m.avatar ?? AVATARS[i % AVATARS.length]!,
      cardColor: m.cardColor ?? CARD_COLORS[i % CARD_COLORS.length]!,
    })),
  }));
}

function nextNumber(p: TeamProject): number {
  return Math.max(
    p.nextTaskNumber ?? 101,
    ...p.tasks.map((t) => (Number(t.code.replace('GT-', '')) || 0) + 1),
  );
}

function loadProjects(): TeamProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TeamProject[];
      if (Array.isArray(parsed) && parsed.length > 0) return migrate(parsed);
    }
  } catch {
    // fallback
  }
  return migrate(SEED_PROJECTS);
}

export function useStore() {
  const [projects, setProjects] = useState<TeamProject[]>(loadProjects);
  const [activeProjectId, setActiveProjectId] = useState(() => projects[0]!.id);

  const project =
    projects.find((p) => p.id === activeProjectId) ?? projects[0]!;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // ignore
    }
  }, [projects]);

  const updateProject = (updater: (p: TeamProject) => TeamProject) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === project.id ? updater(p) : p)),
    );
  };

  const updateTask = (taskId: string, updater: (t: Task) => Task) => {
    updateProject((p) => ({
      ...p,
      tasks: p.tasks.map((t) => (t.id === taskId ? updater(t) : t)),
    }));
  };

  return {
    projects,
    project,
    selectProject: setActiveProjectId,

    createTask(input: TaskInput): Task {
      const assignee = project.members.find((m) => m.id === input.assigneeId);
      const number = nextNumber(project);
      const idx = number - 101;
      const created: Task = {
        ...input,
        id: `t-${Date.now()}`,
        code: `GT-${number}`,
        title: input.title.trim(),
        description:
          input.description.trim() || 'New task added to the board.',
        division: assignee?.division ?? 'code',
        stage: 'TODO',
        hours: Math.max(1, Number(input.hours) || 2),
        noteColor: NOTE_COLORS[idx % NOTE_COLORS.length]!,
        pinColor: PIN_COLORS[idx % PIN_COLORS.length]!,
        tilt: TILTS[idx % TILTS.length]!,
        comments: [],
      };
      updateProject((p) => ({
        ...p,
        tasks: [...p.tasks, created],
        nextTaskNumber: number + 1,
      }));
      return created;
    },

    editTask(taskId: string, input: TaskInput) {
      const member = project.members.find((m) => m.id === input.assigneeId);
      updateTask(taskId, (t) => ({
        ...t,
        ...input,
        title: input.title.trim(),
        description: input.description.trim(),
        hours: Math.max(1, Number(input.hours) || 1),
        division: member?.division ?? t.division,
      }));
    },

    deleteTask(taskId: string) {
      updateProject((p) => ({
        ...p,
        nextTaskNumber: nextNumber(p),
        tasks: p.tasks.filter((t) => t.id !== taskId),
      }));
    },

    setStage(taskId: string, stage: TaskStage) {
      updateTask(taskId, (t) => ({ ...t, stage }));
    },

    reassign(taskId: string, assigneeId: string) {
      const member = project.members.find((m) => m.id === assigneeId);
      updateTask(taskId, (t) => ({
        ...t,
        assigneeId,
        division: member?.division ?? t.division,
      }));
    },

    toggleBlocker(taskId: string) {
      updateTask(taskId, (t) => ({ ...t, isBlocker: !t.isBlocker }));
    },

    addComment(taskId: string, author: string, text: string) {
      updateTask(taskId, (t) => ({
        ...t,
        comments: [
          ...t.comments,
          {
            id: `c-${Date.now()}`,
            author,
            text,
            ts: new Date().toLocaleString('id-ID', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
        ],
      }));
    },

    editComment(taskId: string, commentId: string, text: string) {
      updateTask(taskId, (t) => ({
        ...t,
        comments: t.comments.map((c) =>
          c.id === commentId ? { ...c, text } : c,
        ),
      }));
    },

    deleteComment(taskId: string, commentId: string) {
      updateTask(taskId, (t) => ({
        ...t,
        comments: t.comments.filter((c) => c.id !== commentId),
      }));
    },

    createMember(input: MemberInput) {
      updateProject((p) => {
        const member: Member = {
          ...input,
          id: `m-${Date.now()}`,
          cardColor: CARD_COLORS[p.members.length % CARD_COLORS.length]!,
          shirtColor: '#0058AB',
          hairColor: '#1E293B',
          skinColor: '#F3C69F',
          bgTint: '#E0F2FE',
        };
        return { ...p, members: [...p.members, member] };
      });
    },

    editMember(memberId: string, input: MemberInput) {
      updateProject((p) => ({
        ...p,
        members: p.members.map((m) =>
          m.id === memberId ? { ...m, ...input } : m,
        ),
        tasks: p.tasks.map((t) =>
          t.assigneeId === memberId ? { ...t, division: input.division } : t,
        ),
      }));
    },

    /** Their tasks stay on the board as unassigned. */
    deleteMember(memberId: string) {
      updateProject((p) => ({
        ...p,
        members: p.members.filter((m) => m.id !== memberId),
        tasks: p.tasks.map((t) =>
          t.assigneeId === memberId ? { ...t, assigneeId: '' } : t,
        ),
      }));
    },

    createProject(name: string, subtitle: string) {
      const created: TeamProject = {
        id: `p-${Date.now()}`,
        name,
        subtitle,
        members: [],
        tasks: [],
      };
      setProjects((prev) => [...prev, created]);
      setActiveProjectId(created.id);
    },

    editProject(name: string, subtitle: string) {
      updateProject((p) => ({ ...p, name, subtitle }));
    },

    /** The last project is kept: the app always needs one to show. */
    deleteProject() {
      const rest = projects.filter((p) => p.id !== project.id);
      if (rest.length === 0) return;
      setProjects(rest);
      setActiveProjectId(rest[0]!.id);
    },

    resetDemo() {
      setProjects(migrate(SEED_PROJECTS));
      setActiveProjectId(SEED_PROJECTS[0]!.id);
    },
  };
}

export type Store = ReturnType<typeof useStore>;
