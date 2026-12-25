import { useState } from 'react';
import {
  AVATARS,
  DIVISIONS,
  avatarUrl,
  type Division,
  type Member,
} from '../data';
import type { MemberInput } from '../store';
import { Modal } from './Modal';
import { BTN, BTN_PRIMARY, FIELD } from './ui';

interface MemberFormDialogProps {
  /** Present when editing an existing member. */
  member?: Member;
  onSubmit: (input: MemberInput) => void;
  onClose: () => void;
}

export function MemberFormDialog({
  member,
  onSubmit,
  onClose,
}: MemberFormDialogProps) {
  const [form, setForm] = useState<MemberInput>(() => ({
    name: member?.name ?? '',
    division: member?.division ?? 'code',
    roleLabel: member?.roleLabel ?? '',
    capacityHours: member?.capacityHours ?? 14,
    avatar: member?.avatar ?? AVATARS[0]!,
  }));
  const set = <K extends keyof MemberInput>(key: K, value: MemberInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <Modal title={member ? 'Edit Member' : 'Add Member'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.name.trim()) return;
          onSubmit({
            ...form,
            name: form.name.trim(),
            roleLabel: form.roleLabel.trim(),
          });
        }}
        className="p-5 space-y-3 text-xs max-h-[70dvh] overflow-y-auto"
      >
        <label className="block space-y-1">
          <span className="font-extrabold">Name *</span>
          <input
            required
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            className={FIELD}
          />
        </label>
        <label className="block space-y-1">
          <span className="font-extrabold">Role</span>
          <input
            value={form.roleLabel}
            onChange={(e) => set('roleLabel', e.target.value)}
            placeholder="e.g. Frontend Dev"
            className={FIELD}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="font-extrabold">Division</span>
            <select
              value={form.division}
              onChange={(e) => set('division', e.target.value as Division)}
              className={FIELD}
            >
              {DIVISIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-extrabold">Capacity (hours)</span>
            <input
              type="number"
              required
              min="1"
              max="80"
              value={form.capacityHours}
              onChange={(e) => set('capacityHours', Number(e.target.value))}
              className={FIELD}
            />
          </label>
        </div>
        <fieldset className="space-y-1">
          <legend className="font-extrabold">Avatar</legend>
          <div className="flex flex-wrap gap-2">
            {AVATARS.map((name) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                aria-pressed={form.avatar === name}
                onClick={() => set('avatar', name)}
                className={`h-16 w-16 overflow-hidden rounded-xl border-2 ${
                  form.avatar === name
                    ? 'border-(--ikea-blue) bg-(--bg-yellow)'
                    : 'border-(--ikea-blue-dark)/30 bg-white'
                }`}
              >
                <img
                  src={avatarUrl(name)}
                  alt=""
                  className="h-full w-full object-cover object-top"
                />
              </button>
            ))}
          </div>
        </fieldset>
        <div className="pt-2 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={BTN}>
            Cancel
          </button>
          <button type="submit" className={BTN_PRIMARY}>
            {member ? 'Save' : 'Add Member'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
