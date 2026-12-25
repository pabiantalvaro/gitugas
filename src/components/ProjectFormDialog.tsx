import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { TeamProject } from '../data';
import { Modal } from './Modal';
import { BTN, BTN_DANGER, BTN_PRIMARY, FIELD } from './ui';

interface ProjectFormDialogProps {
  /** Present when editing an existing project. */
  project?: TeamProject;
  /** Absent when the project cannot be deleted. */
  onDelete?: () => void;
  onSubmit: (name: string, subtitle: string) => void;
  onClose: () => void;
}

export function ProjectFormDialog({
  project,
  onDelete,
  onSubmit,
  onClose,
}: ProjectFormDialogProps) {
  const [name, setName] = useState(project?.name ?? '');
  const [subtitle, setSubtitle] = useState(project?.subtitle ?? '');

  return (
    <Modal title={project ? 'Edit Project' : 'New Project'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onSubmit(name.trim(), subtitle.trim());
        }}
        className="p-5 space-y-3 text-xs"
      >
        <label className="block space-y-1">
          <span className="font-extrabold">Project Name *</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={FIELD}
          />
        </label>
        <label className="block space-y-1">
          <span className="font-extrabold">Subtitle</span>
          <input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className={FIELD}
          />
        </label>
        <div className="pt-2 flex flex-wrap justify-end gap-2">
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className={`${BTN_DANGER} mr-auto`}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          )}
          <button type="button" onClick={onClose} className={BTN}>
            Cancel
          </button>
          <button type="submit" className={BTN_PRIMARY}>
            {project ? 'Save' : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
