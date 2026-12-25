import { MessageSquare } from 'lucide-react';
import type { Member, Task } from '../data';

interface MembersPageProps {
  members: Member[];
  tasks: Task[];
  onSelectMember: (member: Member) => void;
}

function PortraitAvatar({ member }: { member: Member }) {
  return (
    <svg
      viewBox="0 0 110 124"
      className="w-28 h-32 shrink-0 select-none"
      aria-hidden="true"
    >
      {/* Shoulders / Shirt */}
      <path
        d="M12 124 C14 90, 34 78, 55 78 C76 78, 96 90, 98 124 Z"
        fill={member.shirtColor}
        stroke="#003366"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Collar detail */}
      <path
        d="M42 80 L55 96 L68 80"
        fill="none"
        stroke="#003366"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Neck */}
      <rect
        x="45"
        y="62"
        width="20"
        height="22"
        rx="8"
        fill={member.skinColor}
        stroke="#003366"
        strokeWidth="3"
      />
      {/* Head */}
      <ellipse
        cx="55"
        cy="46"
        rx="26"
        ry="28"
        fill={member.skinColor}
        stroke="#003366"
        strokeWidth="3.5"
      />
      {/* Hair */}
      <path
        d="M28 42 C28 18, 42 12, 56 12 C72 12, 83 22, 82 40 C74 30, 62 28, 50 32 C40 35, 34 38, 28 42 Z"
        fill={member.hairColor}
        stroke="#003366"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Eyes */}
      <circle cx="45" cy="48" r="3" fill="#003366" />
      <circle cx="65" cy="48" r="3" fill="#003366" />
      {/* Optional Glasses */}
      {member.hasGlasses && (
        <g fill="none" stroke="#003366" strokeWidth="2.8">
          <rect x="35" y="40" width="17" height="14" rx="4" />
          <rect x="58" y="40" width="17" height="14" rx="4" />
          <line x1="52" y1="47" x2="58" y2="47" />
        </g>
      )}
      {/* Smile */}
      <path
        d="M47 59 Q55 65 63 59"
        fill="none"
        stroke="#003366"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MembersPage({
  members,
  tasks,
  onSelectMember,
}: MembersPageProps) {
  return (
    <section aria-label="Team members overview" className="pt-4 sm:pt-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
        {members.map((member) => {
          const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
          const doneCount = memberTasks.filter((t) => t.stage === 'DONE').length;
          const totalCount = memberTasks.length;
          const pct =
            totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

          const activeHours = memberTasks
            .filter((t) => t.stage !== 'DONE')
            .reduce((sum, t) => sum + t.hours, 0);
          const hasBlocker = memberTasks.some(
            (t) => t.isBlocker && t.stage !== 'DONE',
          );
          const isOverloaded =
            hasBlocker || activeHours > member.capacityHours;

          const commentCount = memberTasks.reduce(
            (sum, t) => sum + t.comments.length,
            0,
          );

          return (
            <div key={member.id} className="flex flex-col">
              <button
                type="button"
                onClick={() => onSelectMember(member)}
                className="relative craft-card craft-card-interactive rounded-2xl p-5 pt-4 text-left flex items-end justify-between gap-2 min-h-[168px] overflow-visible focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ikea-blue-dark)"
                style={{ backgroundColor: member.bgTint }}
              >
                {/* Left Column: Huge bold % + name & division */}
                <div className="flex flex-col justify-between h-full gap-4 z-10 min-w-0">
                  <div className="font-display text-5xl sm:text-[54px] font-extrabold leading-none tracking-tight text-(--ikea-blue-dark) mono -mt-7 drop-shadow-[2px_2px_0_#FFDA1A]">
                    {pct}%
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-xl font-bold leading-tight text-(--ink) truncate">
                      {member.name}
                    </p>
                    <p className="text-sm font-bold text-(--ikea-blue)">
                      {member.division}
                    </p>
                  </div>
                </div>

                {/* Right Column: Handmade SVG portrait bust */}
                <div className="relative -mb-5 -mr-1 -mt-8 pointer-events-none">
                  <PortraitAvatar member={member} />
                </div>

                {/* Bottom-right Status Dot (Green = On Track, Red = Overloaded/Blocker) */}
                <span
                  className="absolute -bottom-3 -right-2 h-8 w-8 rounded-full border-[2.5px] border-(--ikea-blue-dark) shadow-[2px_2px_0_#003366]"
                  style={{
                    backgroundColor: isOverloaded
                      ? 'var(--status-red)'
                      : 'var(--status-green)',
                  }}
                  title={
                    isOverloaded
                      ? hasBlocker
                        ? 'Has active blocker'
                        : 'Overloaded'
                      : 'On track'
                  }
                  aria-label={isOverloaded ? 'Needs attention' : 'On track'}
                />
              </button>

              {/* Below-card comment counter (matching sketch!) */}
              <div className="mt-3 px-1 flex items-center gap-1.5 text-xs font-bold text-(--ikea-blue-dark)">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="mono">
                  {commentCount} {commentCount === 1 ? 'comment' : 'comments'}
                </span>
                <span className="text-(--ink-muted) font-semibold ml-auto">
                  {doneCount}/{totalCount} tasks
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
