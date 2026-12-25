import { MessageSquare, Plus } from 'lucide-react';
import { BTN_PRIMARY } from '../components/ui';
import {
  AVATARS,
  CARD_COLORS,
  avatarUrl,
  type Member,
  type Task,
} from '../data';

interface MembersPageProps {
  members: Member[];
  tasks: Task[];
  onSelectMember: (member: Member) => void;
  onAddMember: () => void;
}

function PortraitAvatar({ member }: { member: Member }) {
  return (
    <svg
      viewBox="0 0 120 140"
      className="w-36 h-40 sm:w-40 sm:h-44 shrink-0 select-none block"
      aria-hidden="true"
    >
      {/* Shoulders / Shirt */}
      <path
        d="M8 140 C10 98, 34 86, 60 86 C86 86, 110 98, 112 140 Z"
        fill={member.shirtColor}
        stroke="#002B5C"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M44 88 L60 106 L76 88"
        fill="none"
        stroke="#002B5C"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Neck */}
      <rect
        x="48"
        y="68"
        width="24"
        height="24"
        rx="9"
        fill={member.skinColor}
        stroke="#002B5C"
        strokeWidth="3"
      />
      {/* Head */}
      <ellipse
        cx="60"
        cy="50"
        rx="29"
        ry="31"
        fill={member.skinColor}
        stroke="#002B5C"
        strokeWidth="3.5"
      />
      {/* Hair */}
      <path
        d="M30 45 C30 18, 46 12, 62 12 C79 12, 91 24, 90 43 C81 32, 68 30, 54 34 C43 37, 36 40, 30 45 Z"
        fill={member.hairColor}
        stroke="#002B5C"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Eyes */}
      <circle cx="49" cy="52" r="3.2" fill="#002B5C" />
      <circle cx="71" cy="52" r="3.2" fill="#002B5C" />
      {member.hasGlasses && (
        <g fill="none" stroke="#002B5C" strokeWidth="3">
          <rect x="38" y="43" width="19" height="15" rx="4" />
          <rect x="63" y="43" width="19" height="15" rx="4" />
          <line x1="57" y1="50" x2="63" y2="50" />
        </g>
      )}
      {/* Smile */}
      <path
        d="M51 64 Q60 71 69 64"
        fill="none"
        stroke="#002B5C"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MembersPage({
  members,
  tasks,
  onSelectMember,
  onAddMember,
}: MembersPageProps) {
  return (
    <section aria-label="Team members overview" className="pt-14 sm:pt-16 pb-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-24">
        {members.map((member, idx) => {
          const cardColor =
            member.cardColor ?? CARD_COLORS[idx % CARD_COLORS.length]!;
          const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
          const doneCount = memberTasks.filter((t) => t.stage === 'DONE').length;
          const totalCount = memberTasks.length;
          const weightedScore = memberTasks.reduce((sum, t) => {
            if (t.stage === 'DONE') return sum + 1;
            if (t.stage === 'IN_PROGRESS') return sum + 0.45;
            return sum;
          }, 0);
          const pct =
            totalCount > 0 ? Math.round((weightedScore / totalCount) * 100) : 0;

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
                className="group relative w-full h-[140px] rounded-2xl border-[2.5px] border-(--ikea-blue-dark) shadow-[4px_4px_0_#003366] text-left flex items-end justify-between overflow-visible transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#003366] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--ikea-blue-dark)"
                style={{ backgroundColor: cardColor }}
              >
                {/* Huge outlined white % behind the portrait (z-0) */}
                <span
                  className="pointer-events-none select-none absolute -top-11 left-3 z-0 font-display text-[60px] sm:text-[68px] font-extrabold leading-none tracking-tight mono text-white"
                  style={{
                    WebkitTextStroke: '3.5px #000000',
                    paintOrder: 'stroke fill',
                  }}
                >
                  {pct}%
                </span>

                {/* Bottom-left: crisp white name + label in front (z-20) with card-colored outer stroke */}
                <div className="relative z-20 p-4 sm:p-5 min-w-0 max-w-[75%]">
                  <p
                    className="mono text-xl sm:text-2xl font-bold leading-tight text-white truncate"
                    style={{
                      WebkitTextStroke: `4px ${cardColor}`,
                      paintOrder: 'stroke fill',
                    }}
                  >
                    {member.name}
                  </p>
                  <p
                    className="mono text-xs sm:text-sm font-bold text-white/95 capitalize mt-0.5 truncate"
                    style={{
                      WebkitTextStroke: `3px ${cardColor}`,
                      paintOrder: 'stroke fill',
                    }}
                  >
                    {member.division}
                  </p>
                </div>

                {/* Right: cutout portrait breaking higher above top edge */}
                <div className="pointer-events-none absolute bottom-0 right-0 z-10 flex items-end justify-end overflow-visible">
                  <img
                    src={avatarUrl(member.avatar ?? AVATARS[idx % AVATARS.length]!)}
                    alt={member.name}
                    className="h-[214px] w-auto object-contain object-bottom select-none transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>

                {/* Bottom-right glowing status dot */}
                <span
                  className="absolute -bottom-3 -right-3 z-30 h-7 w-7 rounded-full border-[2.5px] border-(--ikea-blue-dark)"
                  style={{
                    backgroundColor: isOverloaded ? '#FF3B30' : '#39FF4E',
                    boxShadow: isOverloaded
                      ? '2px 2px 0 #003366, 0 0 16px rgba(255, 59, 48, 0.7)'
                      : '2px 2px 0 #003366, 0 0 16px rgba(57, 255, 78, 0.7)',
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

              {/* Below-card comment counter */}
              <div className="mt-4 px-1 flex items-center gap-1.5 text-xs font-bold text-(--ikea-blue-dark)">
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
      {members.length === 0 && (
        <p className="text-sm text-(--ink-muted) text-center">
          No members yet.
        </p>
      )}
      <div className="flex justify-center pt-8">
        <button type="button" onClick={onAddMember} className={BTN_PRIMARY}>
          <Plus className="h-4 w-4" /> Add Member
        </button>
      </div>
    </section>
  );
}
