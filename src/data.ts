export type TaskStage = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type Division = 'code' | 'ui/ux' | 'qa & docs' | 'strategy';
export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface Member {
  id: string;
  name: string;
  division: Division;
  roleLabel: string;
  capacityHours: number;
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  bgTint: string;
  hasGlasses?: boolean;
  /** File name in public/avatars, without extension. */
  avatar?: string;
  cardColor?: string;
}

export interface TaskComment {
  id: string;
  author: string;
  text: string;
  ts: string;
}

export interface Task {
  id: string;
  code: string;
  title: string;
  description: string;
  assigneeId: string;
  division: Division;
  stage: TaskStage;
  priority: Priority;
  hours: number;
  dueDateIso: string; // e.g. '2026-12-25'
  suggestedFinishIso: string; // e.g. '2026-12-23'
  isBlocker: boolean;
  noteColor: string;
  pinColor: string;
  tilt: number; // degrees
  comments: TaskComment[];
}

export interface TeamProject {
  id: string;
  name: string;
  subtitle: string;
  members: Member[];
  tasks: Task[];
  /** Next GT-n code, so deleted codes are never reused. */
  nextTaskNumber?: number;
}

export const STAGE_META: Record<
  TaskStage,
  { label: string; bg: string; fg: string }
> = {
  TODO: { label: 'To Do', bg: '#E2E8F0', fg: '#1E293B' },
  IN_PROGRESS: { label: 'Doing', bg: '#FEF3C7', fg: '#92400E' },
  DONE: { label: 'Done', bg: '#DCFCE7', fg: '#166534' },
};

export const DIVISIONS: Division[] = ['code', 'ui/ux', 'qa & docs', 'strategy'];

export const AVATARS = [
  'thor',
  'sue-storm',
  'shang-chi',
  'dr-doom',
  'gambit',
];

export const CARD_COLORS = [
  '#0F62FE', // electric blue
  '#E11D48', // bold coral red
  '#059669', // emerald green
  '#4338CA', // deep indigo
  '#EA580C', // vibrant orange
];

export const avatarUrl = (name: string) =>
  `${import.meta.env.BASE_URL}avatars/${name}.png`;

export const SEED_PROJECTS: TeamProject[] = [
  {
    id: 'axis-2026',
    name: 'AXIS 2026 Squad',
    subtitle: 'Final sprint · giTugas playful studio',
    members: [
      {
        id: 'm-aldebaran',
        name: 'aldebaran',
        division: 'code',
        roleLabel: 'Core Engineer',
        capacityHours: 14,
        shirtColor: '#0058AB',
        hairColor: '#1E293B',
        skinColor: '#F3C69F',
        bgTint: '#E0F2FE',
        hasGlasses: true,
      },
      {
        id: 'm-bian',
        name: 'Sue Storm',
        division: 'ui/ux',
        roleLabel: 'Frontend & UI/UX',
        capacityHours: 16,
        shirtColor: '#F59E0B',
        hairColor: '#3B2314',
        skinColor: '#EBB990',
        bgTint: '#FEF9C3',
      },
      {
        id: 'm-garuda',
        name: 'garuda',
        division: 'code',
        roleLabel: 'Frontend Dev',
        capacityHours: 16,
        shirtColor: '#16A34A',
        hairColor: '#0F172A',
        skinColor: '#E5AE84',
        bgTint: '#DCFCE7',
      },
      {
        id: 'm-salsa',
        name: 'Victor',
        division: 'qa & docs',
        roleLabel: 'QA & PDF Lead',
        capacityHours: 14,
        shirtColor: '#DC2626',
        hairColor: '#2B1B12',
        skinColor: '#F5CFA8',
        bgTint: '#FEE2E2',
        hasGlasses: true,
      },
      {
        id: 'm-dimas',
        name: 'Bian',
        division: 'strategy',
        roleLabel: 'Pitch & Demo',
        capacityHours: 12,
        shirtColor: '#0058AB',
        hairColor: '#1C1917',
        skinColor: '#E9B58C',
        bgTint: '#E0E7FF',
      },
    ],
    tasks: [
      {
        id: 't1',
        code: 'GT-101',
        title: 'Build persistent topbar & floating lightning bar',
        description:
          'Keep giTugas wordmark, pill nav tabs, project dropdown, and floating bottom progress bar pinned across all 4 pages.',
        assigneeId: 'm-aldebaran',
        division: 'code',
        stage: 'DONE',
        priority: 'HIGH',
        hours: 4,
        dueDateIso: '2026-12-18',
        suggestedFinishIso: '2026-12-16',
        isBlocker: false,
        noteColor: '#FFFDF2',
        pinColor: '#DC2626',
        tilt: -1.8,
        comments: [
          {
            id: 'c1',
            author: 'bian',
            text: 'Love the lightning bolt right at the progress tip!',
            ts: '18 Des, 14:20',
          },
        ],
      },
      {
        id: 't2',
        code: 'GT-102',
        title: 'Design handmade member portrait cards',
        description:
          'Create bold percentage headers, illustrated character portraits peeking from cards, red/green overload dots, and comment counters.',
        assigneeId: 'm-bian',
        division: 'ui/ux',
        stage: 'IN_PROGRESS',
        priority: 'HIGH',
        hours: 6,
        dueDateIso: '2026-12-23',
        suggestedFinishIso: '2026-12-21',
        isBlocker: false,
        noteColor: '#DBEAFE',
        pinColor: '#0058AB',
        tilt: 1.6,
        comments: [
          {
            id: 'c2',
            author: 'aldebaran',
            text: 'Make sure the % number stays legible on mobile!',
            ts: '20 Des, 10:15',
          },
          {
            id: 'c3',
            author: 'bian',
            text: 'Got it, using Space Grotesk ExtraBold + tabular nums.',
            ts: '20 Des, 10:42',
          },
          {
            id: 'c4',
            author: 'garuda',
            text: 'Tested at 375px, super crisp!',
            ts: '21 Des, 09:05',
          },
        ],
      },
      {
        id: 't3',
        code: 'GT-103',
        title: 'Wire interactive sticky-note task pinboard',
        description:
          'Tilted sticky notes with pushpins, quick stage cycle button, click-to-edit modal, and starburst + New Task sticker.',
        assigneeId: 'm-garuda',
        division: 'code',
        stage: 'DONE',
        priority: 'HIGH',
        hours: 5,
        dueDateIso: '2026-12-21',
        suggestedFinishIso: '2026-12-19',
        isBlocker: false,
        noteColor: '#DCFCE7',
        pinColor: '#DC2626',
        tilt: -1.1,
        comments: [],
      },
      {
        id: 't4',
        code: 'GT-104',
        title: 'Optimize mobile calendar hatched deadline cells',
        description:
          'Render hard deadline vs. suggested finish date markers clearly across the December 2026 grid.',
        assigneeId: 'm-aldebaran',
        division: 'code',
        stage: 'TODO',
        priority: 'HIGH',
        hours: 7,
        dueDateIso: '2026-12-25',
        suggestedFinishIso: '2026-12-22',
        isBlocker: true,
        noteColor: '#FEE2E2',
        pinColor: '#0058AB',
        tilt: 2.0,
        comments: [
          {
            id: 'c5',
            author: 'salsa',
            text: 'Deadline is Dec 25! Let us finish by Dec 22.',
            ts: '21 Des, 15:00',
          },
        ],
      },
      {
        id: 't5',
        code: 'GT-105',
        title: 'Build toggleable Sheets View (Person / Tasks / Division)',
        description:
          'Clean spreadsheet-style table with instant 3-way view toggle and inline status dropdown.',
        assigneeId: 'm-garuda',
        division: 'code',
        stage: 'IN_PROGRESS',
        priority: 'MEDIUM',
        hours: 6,
        dueDateIso: '2026-12-24',
        suggestedFinishIso: '2026-12-22',
        isBlocker: false,
        noteColor: '#FFFDF2',
        pinColor: '#F59E0B',
        tilt: -2.1,
        comments: [],
      },
      {
        id: 't6',
        code: 'GT-106',
        title: 'Draft 3–5 page Summary PDF with screenshots',
        description:
          'Include problem, target users, user/state flow diagram, desktop + mobile screenshots, and live links.',
        assigneeId: 'm-salsa',
        division: 'qa & docs',
        stage: 'DONE',
        priority: 'MEDIUM',
        hours: 4,
        dueDateIso: '2026-12-24',
        suggestedFinishIso: '2026-12-23',
        isBlocker: false,
        noteColor: '#DBEAFE',
        pinColor: '#DC2626',
        tilt: 1.2,
        comments: [
          {
            id: 'c6',
            author: 'dimas',
            text: 'Ready for final proofread tonight!',
            ts: '22 Des, 18:10',
          },
        ],
      },
      {
        id: 't7',
        code: 'GT-107',
        title: 'Record 3-minute live demo video (no slides)',
        description:
          'Show switching teams, member cards, sticky board, calendar deadlines, and sheets view in one smooth take.',
        assigneeId: 'm-dimas',
        division: 'strategy',
        stage: 'TODO',
        priority: 'HIGH',
        hours: 5,
        dueDateIso: '2026-12-25',
        suggestedFinishIso: '2026-12-24',
        isBlocker: false,
        noteColor: '#FEF9C3',
        pinColor: '#0058AB',
        tilt: 1.8,
        comments: [],
      },
      {
        id: 't8',
        code: 'GT-108',
        title: 'Final Incognito QA across live Vercel URL',
        description:
          'Check keyboard navigation, focus rings, localStorage reset, and 0 console errors.',
        assigneeId: 'm-salsa',
        division: 'qa & docs',
        stage: 'IN_PROGRESS',
        priority: 'HIGH',
        hours: 3,
        dueDateIso: '2026-12-25',
        suggestedFinishIso: '2026-12-24',
        isBlocker: false,
        noteColor: '#DCFCE7',
        pinColor: '#0058AB',
        tilt: -1.4,
        comments: [],
      },
      {
        id: 't9',
        code: 'GT-109',
        title: 'Polish IKEA yellow/blue contrast & hover states',
        description:
          'Verify WCAG AA readability on every card, button, and floating progress pill.',
        assigneeId: 'm-bian',
        division: 'ui/ux',
        stage: 'DONE',
        priority: 'LOW',
        hours: 3,
        dueDateIso: '2026-12-19',
        suggestedFinishIso: '2026-12-17',
        isBlocker: false,
        noteColor: '#FFFDF2',
        pinColor: '#16A34A',
        tilt: -0.8,
        comments: [],
      },
    ],
  },
  {
    id: 'campus-crew',
    name: 'Campus Event Crew',
    subtitle: 'Workshop UI/UX & Design Day',
    members: [
      {
        id: 'c-nadia',
        name: 'nadia',
        division: 'strategy',
        roleLabel: 'Project Lead',
        capacityHours: 12,
        shirtColor: '#0058AB',
        hairColor: '#1C1917',
        skinColor: '#F3C69F',
        bgTint: '#DBEAFE',
      },
      {
        id: 'c-raka',
        name: 'raka',
        division: 'ui/ux',
        roleLabel: 'Poster & Deck',
        capacityHours: 10,
        shirtColor: '#DC2626',
        hairColor: '#0F172A',
        skinColor: '#E5AE84',
        bgTint: '#FEE2E2',
        hasGlasses: true,
      },
      {
        id: 'c-putri',
        name: 'putri',
        division: 'qa & docs',
        roleLabel: 'Logistics',
        capacityHours: 12,
        shirtColor: '#16A34A',
        hairColor: '#3B2314',
        skinColor: '#F5CFA8',
        bgTint: '#DCFCE7',
      },
    ],
    tasks: [
      {
        id: 'ct1',
        code: 'EV-201',
        title: 'Confirm auditorium booking & sound system',
        description: 'Lock Room A201 for 80 participants.',
        assigneeId: 'c-putri',
        division: 'qa & docs',
        stage: 'DONE',
        priority: 'HIGH',
        hours: 3,
        dueDateIso: '2026-12-16',
        suggestedFinishIso: '2026-12-14',
        isBlocker: false,
        noteColor: '#DCFCE7',
        pinColor: '#16A34A',
        tilt: -1.5,
        comments: [],
      },
      {
        id: 'ct2',
        code: 'EV-202',
        title: 'Publish playful event poster & IG carousel',
        description: 'Yellow + blue bold theme matching the workshop kits.',
        assigneeId: 'c-raka',
        division: 'ui/ux',
        stage: 'IN_PROGRESS',
        priority: 'MEDIUM',
        hours: 4,
        dueDateIso: '2026-12-23',
        suggestedFinishIso: '2026-12-21',
        isBlocker: false,
        noteColor: '#DBEAFE',
        pinColor: '#0058AB',
        tilt: 1.4,
        comments: [],
      },
      {
        id: 'ct3',
        code: 'EV-203',
        title: 'Finalize speaker cue card & rundown',
        description: 'Send final rundown PDF to both guest speakers.',
        assigneeId: 'c-nadia',
        division: 'strategy',
        stage: 'TODO',
        priority: 'HIGH',
        hours: 3,
        dueDateIso: '2026-12-26',
        suggestedFinishIso: '2026-12-24',
        isBlocker: true,
        noteColor: '#FEE2E2',
        pinColor: '#DC2626',
        tilt: -1.1,
        comments: [],
      },
    ],
  },
];
