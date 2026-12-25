# giTugas — Playful Team Task Studio

> **Platform kolaborasi proyek tim, pembagian penugasan kerja, pelacakan progres berbobot, dan deteksi beban kerja secara visual.**
> Dikembangkan untuk **AXIS 2026 — Frontend Development Competition** (*Application eXcellence in Information Systems*).

- **Tema Resmi:** *"Empowering Organizations & Digital Enterprises through Innovative and User-Centered Web Interfaces"*
- **Kategori Studi Kasus:** **Kategori C — Collaborative Digital Enterprise Platform**
- **Live Demo (Cloudflare Workers):** https://gitugas.aldebaran26adhitya.workers.dev
- **Repositori:** https://github.com/pabiantalvaro/gitugas

---

## Ringkasan Masalah & Solusi

Dalam proyek tim lintas divisi (*code*, *ui/ux*, *qa & docs*, *strategy*), tim sering mengalami tiga kendala utama:
1. **Ketimpangan beban kerja tidak terlihat** hingga mendekati tenggat waktu.
2. **Progres aktual kabur** karena tugas berstatus *Doing* sering dianggap sama dengan *To Do* atau *Done*.
3. **Alat manajemen terasa kaku** sehingga anggota tim jarang memperbarui status maupun berdiskusi di konteks tugas.

**giTugas** hadir sebagai antarmuka web kolaboratif bergaya *playful craft studio* (terinspirasi kontras tegas biru–kuning bergaya katalog IKEA) yang menyatukan **4 sudut pandang terhubung** dalam satu aplikasi ringan: **Members**, **Tasks**, **Calendar**, dan **Sheets**—tanpa perlu konfigurasi backend agar dapat langsung didemonstrasikan secara *end-to-end* dengan data contoh.

---

## Fitur Utama

### 1. Members — Ringkasan Anggota & Deteksi Beban Kerja
- Kartu profil anggota dengan avatar cutout karakter, warna kartu berbeda, label divisi, serta jumlah komentar aktif.
- **Indikator Progres Berbobot (*Weighted Progress %*):** menghitung penyelesaian tugas berdasarkan tahap (`Done` = 100%, `Doing` = 45%, `To Do` = 0%).
- **Status Beban Kerja & Blocker:** titik status bercahaya menandai anggota yang **On track** (hijau) atau **Needs attention** (merah) ketika memiliki *blocker* aktif atau beban kerja berlebih.
- **Modal Detail Anggota:** klik kartu anggota untuk meninjau daftar tugas dan beban kerja spesifik anggota tersebut.

### 2. Tasks — Papan Sticky Notes Interaktif
- Tampilan papan *sticky notes* dengan pin warna dan rotasi ringan agar mudah dipindai secara visual.
- **Ubah Tahap Cepat:** siklus status langsung dari kartu (`To Do` → `Doing` → `Done` → `To Do`) dengan pembaruan otomatis ke seluruh tampilan lain.
- **Detail Tugas & Kolom Komentar:** klik judul tugas untuk membuka dialog detail, melihat deskripsi/tenggat, dan mengirim komentar diskusi tim.
- **Tambah Tugas Baru:** modal pembuatan tugas dengan input judul, deskripsi, penanggung jawab (*assignee*), prioritas, estimasi jam, *deadline*, *suggested finish*, dan penanda *blocker*.

### 3. Calendar — Kalender Desember 2026 Dual-Marker
- Membedakan **Deadline** (biru, ikon bendera) dan **Suggested Finish** (kuning, ikon petir) pada satu kalender bulanan agar tim tidak baru selesai tepat di hari-H.
- Status **Done** ditandai secara konsisten dengan indikator hijau dan ikon centang.
- Klik tanggal mana pun untuk menampilkan daftar tugas *deadline* maupun *suggested finish* pada hari tersebut dan membuka detail tugas.
- Tampilan kode tugas diadaptasi ringkas pada layar ponsel agar sel kalender tetap rapi dan terbaca.

### 4. Sheets — Tabel Terstruktur 3 Mode
- Toggle instan untuk mengelompokkan data tugas dalam tiga sudut pandang:
  - **By Person** (berdasarkan anggota tim)
  - **By Tasks** (daftar lengkap semua tugas)
  - **By Division** (berdasarkan divisi `code`, `ui/ux`, `qa & docs`, `strategy`)
- Perubahan status (*stage*) langsung dari tabel akan menyinkronkan seluruh tampilan (*Members*, *Tasks*, *Calendar*, dan *progress bar* bawah).

### 5. Navigasi Persisten & Pengalaman Pengguna
- **Project Switcher** pada header untuk berpindah antar proyek tim.
- **Floating Progress Bar** di bagian bawah yang menampilkan rasio penyelesaian tugas tim secara *real-time*.
- **Persistensi Lokal (`localStorage`):** setiap perubahan tugas, status, dan komentar tersimpan di browser (`gitugas_ikea_v3`).
- **Tombol Reset Demo:** mengembalikan seluruh data ke kondisi awal untuk memudahkan demonstrasi berulang.
- **Notifikasi Toast:** umpan balik singkat setelah aksi penting.

---

## Kesesuaian dengan Kriteria Penilaian AXIS 2026

| Kriteria | Bobot | Implementasi pada giTugas |
| --- | :---: | --- |
| **Fungsionalitas & Implementasi** | **35%** | Seluruh alur utama berjalan fungsional (bukan prototipe statis): tambah tugas, ubah *stage* lintas halaman, komentar tugas, perpindahan proyek, sinkronisasi otomatis ke semua view, persistensi `localStorage`, dan *reset demo*. Kode modular dengan TypeScript ketat (`tsc --noEmit`). |
| **Analisis & Perancangan** | **30%** | Dirancang spesifik untuk **Kategori C (Collaborative Digital Enterprise Platform)** dengan 4 perspektif komplementer (*Members*, *Tasks*, *Calendar*, *Sheets*) sehingga satu sumber data menjawab kebutuhan manajer tim, kontributor, dan evaluasi jadwal. |
| **UI/UX & Responsivitas** | **20%** | Konsistensi tipografi (*Space Grotesk*, *Plus Jakarta Sans*, *JetBrains Mono*), palet kontras tinggi, tata letak responsif desktop–ponsel, dukungan navigasi keyboard (`button`, `role="tablist"`, `aria-selected`, `aria-current`, `<dialog>`, `Escape` untuk menutup menu, dan `focus-visible`). |
| **Inovasi & Kelayakan Solusi** | **15%** | Menggabungkan estetika *playful sticky-note studio* dengan metrik praktis: *weighted progress %*, indikator beban/blocker pada avatar anggota, serta pembeda visual **Deadline vs Suggested Finish** di kalender. Mudah diperluas ke backend REST/GraphQL atau sinkronisasi waktu nyata. |

### Checklist Standar Minimum Aplikasi Web
- [x] Dapat diakses secara publik di Cloudflare Workers (`https://gitugas.aldebaran26adhitya.workers.dev`).
- [x] Fitur utama berjalan fungsional di sisi klien dengan data contoh lengkap.
- [x] Pengguna dapat menyelesaikan alur utama (melihat tim → menambah tugas → mengubah status → berdiskusi → memantau kalender & tabel).
- [x] Navigasi ramah papan ketik dengan indikator fokus (`focus-visible`) yang jelas.
- [x] Responsif pada layar desktop maupun smartphone.

---

## Petunjuk Demonstrasi (Panduan Dewan Juri)

1. **Buka halaman Members** (tampilan awal): amati persentase progres berbobot tiap anggota, titik status hijau/merah (*on track* / *needs attention*), serta jumlah komentar. Klik salah satu kartu anggota untuk membuka ringkasan tugasnya.
2. **Pindah ke tab Tasks**: klik tombol transisi status pada salah satu kartu *sticky note* untuk memindahkan tahap (`To Do` → `Doing` → `Done`). Perhatikan perubahan pada *floating progress bar* di bawah layar.
3. **Buka detail tugas & tambah komentar**: klik judul tugas, tambahkan komentar baru, lalu tutup dialog. Jumlah komentar pada kartu tugas dan kartu anggota akan ikut bertambah.
4. **Tambah tugas baru**: klik tombol tambah tugas pada header/papan, isi form, lalu simpan. Tugas baru langsung muncul di *Tasks*, *Calendar*, dan *Sheets*.
5. **Cek tab Calendar**: pilih tanggal yang memiliki penanda *Deadline* (biru) atau *Suggested Finish* (kuning), lalu verifikasi tugas yang sudah `Done` berubah menjadi hijau.
6. **Cek tab Sheets**: coba ketiga mode tampilan (**By Person**, **By Tasks**, **By Division**) dan ubah status tugas langsung dari tabel.
7. **Reset Demo**: gunakan tombol **Reset** pada menu header untuk mengembalikan data contoh ke kondisi semula.

---

## Arsitektur Proyek & Teknologi

```text
gitugas/
├── .github/workflows/
│   └── deploy.yml          # Pipeline CI/CD build & deploy ke GitHub Pages
├── public/avatars/         # Aset gambar avatar anggota tim
├── src/
│   ├── components/
│   │   └── AppShell.tsx    # Header persisten, navigasi tab, menu proyek, progress bar
│   ├── pages/
│   │   ├── MembersPage.tsx # Kartu anggota, weighted progress %, indikator blocker/overload
│   │   ├── TaskBoardPage.tsx # Papan sticky notes & siklus status tugas
│   │   ├── CalendarPage.tsx  # Kalender Desember 2026 (Deadline vs Suggested Finish)
│   │   └── SheetsPage.tsx    # Tabel 3 mode (By Person / By Tasks / By Division)
│   ├── data.ts             # Tipe TypeScript, metadata stage, & seed data proyek
│   ├── App.tsx             # State utama, modal (<dialog>), persistensi localStorage
│   ├── index.css           # Token warna, utilitas craft UI, & styling responsif
│   └── main.tsx            # Entry point React
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts          # Konfigurasi Vite dengan base './' (kompatibel di root & subpath)
```

**Tech Stack:**
- **React 19** + **TypeScript 5.8**
- **Vite 6** (build produksi cepat & optimasi aset)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** (ikon antarmuka konsisten)
- **LocalStorage API** (persistensi sisi klien tanpa backend)

---

## Menjalankan Secara Lokal

Prasyarat: **Node.js** (disarankan v20+ atau v22) dan **npm**.

```bash
git clone https://github.com/pabiantalvaro/gitugas.git
cd gitugas
npm install
npm run dev
```

Buka URL lokal yang ditampilkan terminal (biasanya `http://localhost:5173/`).

Perintah lain yang tersedia:

```bash
npm run build     # Pemeriksaan TypeScript (tsc --noEmit) & build produksi ke dist/
npm run preview   # Pratinjau hasil build produksi secara lokal
```

---

## Deployment (Cloudflare Workers & GitHub Pages)

Konfigurasi Vite menggunakan `base: './'` dan seluruh aset di `public/avatars/` dirujuk melalui `import.meta.env.BASE_URL`, sehingga hasil build (`dist/`) berjalan mulus baik di root domain maupun subpath:

### Cloudflare Workers (Aktif)
```bash
npm run build
cf deploy ./dist
```
Live URL: https://gitugas.aldebaran26adhitya.workers.dev

### GitHub Pages (Alternatif via GitHub Actions)
Repositori ini juga menyertakan workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Pemilik repositori cukup membuka **Settings → Pages → Build and deployment → Source** dan memilih **GitHub Actions**.

---

## Rencana Pengembangan Selanjutnya

- Integrasi backend & autentikasi untuk kolaborasi *real-time* lintas perangkat.
- Filter, pencarian cepat, dan pengurutan lanjutan pada papan tugas & tabel.
- Dukungan *drag-and-drop* antar status serta navigasi lintas bulan pada kalender.
- Ekspor laporan progres proyek ke CSV / PDF.
