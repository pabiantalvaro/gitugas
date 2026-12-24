export type TaskStage = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type Priority = 'TINGGI' | 'SEDANG' | 'RENDAH';

export interface Member {
  id: string;
  name: string;
  role: string;
  initials: string;
  capacityHours: number;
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
  stage: TaskStage;
  priority: Priority;
  hours: number;
  dueDate: string;
  isBlocker: boolean;
  tags: string[];
  comments: TaskComment[];
}

export interface ActivityLog {
  id: string;
  ts: string;
  actor: string;
  action: string;
  target: string;
}

export const STAGES: Array<{ id: TaskStage; label: string }> = [
  { id: 'TODO', label: 'To Do' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'REVIEW', label: 'Review' },
  { id: 'DONE', label: 'Done' },
];

export const SEED_MEMBERS: Member[] = [
  {
    id: 'm1',
    name: 'Nadia Kusuma',
    role: 'Frontend Lead',
    initials: 'NK',
    capacityHours: 16,
  },
  {
    id: 'm2',
    name: 'Raka Pratama',
    role: 'UI/UX Designer',
    initials: 'RP',
    capacityHours: 16,
  },
  {
    id: 'm3',
    name: 'Dimas Mahendra',
    role: 'System Analyst',
    initials: 'DM',
    capacityHours: 14,
  },
  {
    id: 'm4',
    name: 'Salsa Nabila',
    role: 'QA & Docs',
    initials: 'SN',
    capacityHours: 14,
  },
];

export const SEED_TASKS: Task[] = [
  {
    id: 't1',
    code: 'BGK-101',
    title: 'Rancang sistem navigasi & layout responsif mobile',
    description:
      'Pastikan seluruh halaman nyaman dipakai di layar 375px tanpa scroll horizontal dan fokus keyboard terlihat jelas.',
    assigneeId: 'm1',
    stage: 'IN_PROGRESS',
    priority: 'TINGGI',
    hours: 8,
    dueDate: '25 Des',
    isBlocker: false,
    tags: ['UI/UX', 'Mobile'],
    comments: [
      {
        id: 'c1',
        author: 'Raka Pratama',
        text: 'Spacing topbar mobile sudah diuji di Safari iOS, tinggal perbesar tombol filter.',
        ts: '24 Des, 11:20',
      },
    ],
  },
  {
    id: 't2',
    code: 'BGK-102',
    title: 'Integrasi detektor beban kerja & tombol seimbangkan otomatis',
    description:
      'Hitung total jam aktif per anggota tim (kecuali Done), tandai anggota >100% kapasitas, dan sediakan aksi pindah tugas 1-klik.',
    assigneeId: 'm1',
    stage: 'TODO',
    priority: 'TINGGI',
    hours: 7,
    dueDate: '25 Des',
    isBlocker: true,
    tags: ['Core', 'Logic'],
    comments: [],
  },
  {
    id: 't3',
    code: 'BGK-103',
    title: 'Perbaiki validasi form tambah tugas & batas estimasi jam',
    description:
      'Pastikan judul wajib diisi dan jam estimasi minimal 1 jam sebelum tugas masuk ke papan Kanban.',
    assigneeId: 'm1',
    stage: 'TODO',
    priority: 'SEDANG',
    hours: 5,
    dueDate: '25 Des',
    isBlocker: false,
    tags: ['Validasi'],
    comments: [],
  },
  {
    id: 't4',
    code: 'BGK-104',
    title: 'Audit kontras warna Dark Mode & Light Mode (WCAG AA)',
    description:
      'Cek kontras semua badge prioritas, teks sekunder, dan tombol aksi utama pada tema terang maupun gelap.',
    assigneeId: 'm2',
    stage: 'REVIEW',
    priority: 'SEDANG',
    hours: 6,
    dueDate: '25 Des',
    isBlocker: false,
    tags: ['Design', 'A11y'],
    comments: [],
  },
  {
    id: 't5',
    code: 'BGK-105',
    title: 'Susun diagram alur pengguna & state untuk PDF Ringkasan',
    description:
      'Lengkapi 3–5 halaman dokumen ringkasan PDF sesuai Lampiran A panduan kompetisi.',
    assigneeId: 'm3',
    stage: 'IN_PROGRESS',
    priority: 'TINGGI',
    hours: 6,
    dueDate: '25 Des',
    isBlocker: false,
    tags: ['Dokumentasi'],
    comments: [],
  },
  {
    id: 't6',
    code: 'BGK-106',
    title: 'Rekam video demo 3 menit & cek seluruh tautan di Incognito',
    description:
      'Demonstrasikan alur pindah status Kanban, detektor overload, auto-rebalance, dan ringkasan aktivitas.',
    assigneeId: 'm4',
    stage: 'TODO',
    priority: 'TINGGI',
    hours: 4,
    dueDate: '25 Des',
    isBlocker: false,
    tags: ['Demo', 'QA'],
    comments: [],
  },
  {
    id: 't7',
    code: 'BGK-100',
    title: 'Inisialisasi repo publik & deploy awal ke edge hosting',
    description:
      'Setup Vite + React + Tailwind v4 serta verifikasi build produksi tanpa error.',
    assigneeId: 'm3',
    stage: 'DONE',
    priority: 'RENDAH',
    hours: 4,
    dueDate: '23 Des',
    isBlocker: false,
    tags: ['Deploy'],
    comments: [],
  },
];

export const SEED_ACTIVITIES: ActivityLog[] = [
  {
    id: 'act-1',
    ts: '24 Des, 14:10',
    actor: 'Raka Pratama',
    action: 'memindahkan ke Review',
    target: 'BGK-104 · Audit kontras warna Dark Mode & Light Mode',
  },
  {
    id: 'act-2',
    ts: '24 Des, 13:05',
    actor: 'Nadia Kusuma',
    action: 'menandai Blocker pada',
    target: 'BGK-102 · Integrasi detektor beban kerja',
  },
  {
    id: 'act-3',
    ts: '24 Des, 10:30',
    actor: 'Dimas Mahendra',
    action: 'menyelesaikan',
    target: 'BGK-100 · Inisialisasi repo publik & deploy awal',
  },
];
