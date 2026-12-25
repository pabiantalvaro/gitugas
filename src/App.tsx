import { useLayoutEffect, useState } from 'react';
import { AppShell, type PageRoute } from './components/AppShell';
import { MemberDialog } from './components/MemberDialog';
import { MemberFormDialog } from './components/MemberFormDialog';
import { ProjectFormDialog } from './components/ProjectFormDialog';
import { TaskDetailDialog } from './components/TaskDetailDialog';
import { TaskFormDialog } from './components/TaskFormDialog';
import { STAGE_META, type TaskStage } from './data';
import { CalendarPage } from './pages/CalendarPage';
import { MembersPage } from './pages/MembersPage';
import { SheetsPage } from './pages/SheetsPage';
import { TaskBoardPage } from './pages/TaskBoardPage';
import { useStore } from './store';

type Dialog =
  | { type: 'member'; id: string }
  | { type: 'task'; id: string }
  // fromDetail: return to the detail popup when the form is left.
  | { type: 'taskForm'; id?: string; dueIso?: string; fromDetail?: boolean }
  | { type: 'memberForm'; id?: string; fromDetail?: boolean }
  | { type: 'projectForm'; isNew: boolean };

export function App() {
  const store = useStore();
  const { project } = store;
  const [page, setPage] = useState<PageRoute>('members');
  const [toast, setToast] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog | null>(null);

  // Each tab starts at the top instead of inheriting the last scroll offset.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const close = () => setDialog(null);
  const openTask = (id: string) => setDialog({ type: 'task', id });
  const openNewTask = () => setDialog({ type: 'taskForm' });

  const deleteTask = (id: string) => {
    const target = project.tasks.find((t) => t.id === id);
    if (!target || !window.confirm(`Delete ${target.code} "${target.title}"?`))
      return;
    store.deleteTask(id);
    close();
    showToast(`${target.code} deleted`);
  };

  const openMember = (id: string) => setDialog({ type: 'member', id });
  const openNewMember = () => setDialog({ type: 'memberForm' });

  const deleteMember = (id: string) => {
    const target = project.members.find((m) => m.id === id);
    if (
      !target ||
      !window.confirm(
        `Delete ${target.name}? Their tasks will become unassigned.`,
      )
    )
      return;
    store.deleteMember(id);
    close();
    showToast(`${target.name} removed`);
  };

  const deleteProject = () => {
    if (
      !window.confirm(
        `Delete "${project.name}" with its ${project.members.length} members and ${project.tasks.length} tasks?`,
      )
    )
      return;
    store.deleteProject();
    close();
    showToast(`${project.name} deleted`);
  };

  const changeStage = (taskId: string, stage: TaskStage) => {
    store.setStage(taskId, stage);
    showToast(`Moved to ${STAGE_META[stage].label}`);
  };

  const member =
    dialog?.type === 'member'
      ? project.members.find((m) => m.id === dialog.id)
      : undefined;
  const task =
    dialog?.type === 'task'
      ? project.tasks.find((t) => t.id === dialog.id)
      : undefined;

  const editing =
    dialog?.type === 'taskForm'
      ? project.tasks.find((t) => t.id === dialog.id)
      : undefined;

  const editingMember =
    dialog?.type === 'memberForm'
      ? project.members.find((m) => m.id === dialog.id)
      : undefined;

  return (
    <AppShell
      currentPage={page}
      projects={store.projects}
      activeProjectId={project.id}
      doneCount={project.tasks.filter((t) => t.stage === 'DONE').length}
      totalCount={project.tasks.length}
      onNavigate={setPage}
      onSelectProject={(id) => {
        close();
        store.selectProject(id);
      }}
      onOpenNewTask={openNewTask}
      onResetDemo={() => {
        if (
          !window.confirm(
            'Reset to demo data? Everything you added or changed will be lost.',
          )
        )
          return;
        store.resetDemo();
        close();
        showToast('Demo data reset!');
      }}
      onNewProject={() => setDialog({ type: 'projectForm', isNew: true })}
      onEditProject={() => setDialog({ type: 'projectForm', isNew: false })}
    >
      {page === 'members' && (
        <MembersPage
          members={project.members}
          tasks={project.tasks}
          onSelectMember={(m) => openMember(m.id)}
          onAddMember={openNewMember}
        />
      )}

      {page === 'tasks' && (
        <TaskBoardPage
          tasks={project.tasks}
          members={project.members}
          onSelectTask={(t) => openTask(t.id)}
          onCycleStage={changeStage}
          onOpenNewTask={openNewTask}
        />
      )}

      {page === 'calendar' && (
        <CalendarPage
          tasks={project.tasks}
          members={project.members}
          onSelectTask={(t) => openTask(t.id)}
          onAddTask={(dueIso) => setDialog({ type: 'taskForm', dueIso })}
        />
      )}

      {page === 'sheets' && (
        <SheetsPage
          tasks={project.tasks}
          members={project.members}
          onSelectTask={(t) => openTask(t.id)}
          onChangeStage={changeStage}
          onAddTask={openNewTask}
          onEditTask={(id) => setDialog({ type: 'taskForm', id })}
          onDeleteTask={deleteTask}
          onAddMember={openNewMember}
          onEditMember={(id) => setDialog({ type: 'memberForm', id })}
          onDeleteMember={deleteMember}
        />
      )}

      {member && (
        <MemberDialog
          key={member.id}
          member={member}
          tasks={project.tasks}
          onSelectTask={openTask}
          onEdit={() => setDialog({ type: 'memberForm', id: member.id, fromDetail: true })}
          onDelete={() => deleteMember(member.id)}
          onClose={close}
        />
      )}

      {task && (
        <TaskDetailDialog
          key={task.id}
          task={task}
          members={project.members}
          store={store}
          onChangeStage={changeStage}
          onEdit={() => setDialog({ type: 'taskForm', id: task.id, fromDetail: true })}
          onDelete={() => deleteTask(task.id)}
          onClose={close}
        />
      )}

      {dialog?.type === 'taskForm' && (
        <TaskFormDialog
          key={editing?.id ?? 'new'}
          members={project.members}
          task={editing}
          defaultDueIso={dialog.dueIso}
          onClose={() =>
            editing && dialog.fromDetail ? openTask(editing.id) : close()
          }
          onSubmit={(input) => {
            if (editing) {
              store.editTask(editing.id, input);
              if (dialog.fromDetail) openTask(editing.id);
              else close();
              showToast(`${editing.code} saved`);
            } else {
              const created = store.createTask(input);
              close();
              showToast(`${created.code} pinned to board!`);
            }
          }}
        />
      )}

      {dialog?.type === 'memberForm' && (
        <MemberFormDialog
          key={editingMember?.id ?? 'new'}
          member={editingMember}
          onClose={() =>
            editingMember && dialog.fromDetail
              ? openMember(editingMember.id)
              : close()
          }
          onSubmit={(input) => {
            if (editingMember) {
              store.editMember(editingMember.id, input);
              if (dialog.fromDetail) openMember(editingMember.id);
              else close();
            } else {
              store.createMember(input);
              close();
            }
            showToast(`${input.name} saved`);
          }}
        />
      )}

      {dialog?.type === 'projectForm' && (
        <ProjectFormDialog
          project={dialog.isNew ? undefined : project}
          onDelete={
            !dialog.isNew && store.projects.length > 1
              ? deleteProject
              : undefined
          }
          onClose={close}
          onSubmit={(name, subtitle) => {
            if (dialog.isNew) store.createProject(name, subtitle);
            else store.editProject(name, subtitle);
            close();
            showToast(`${name} saved`);
          }}
        />
      )}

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
