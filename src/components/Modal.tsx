import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  eyebrow?: string;
  onClose: () => void;
  children: ReactNode;
}

/** Mounted only while open, so forms inside start with fresh state. */
export function Modal({ title, eyebrow, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [opener] = useState(() => document.activeElement);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [opener]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[min(520px,calc(100vw-2rem))] craft-card rounded-2xl p-0 text-(--ink)"
    >
      <div className="flex items-start justify-between gap-3 px-5 py-4 bg-(--ikea-blue) text-white border-b-[2.5px] border-(--ikea-blue-dark)">
        <div className="min-w-0">
          {eyebrow && (
            <span className="mono text-[11px] font-bold opacity-85">
              {eyebrow}
            </span>
          )}
          <h2 className="font-display text-base font-extrabold">{title}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 inline-flex items-center justify-center shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
