# giTugas — Playful Team Task Studio

**AXIS 2026 | Frontend Development Competition | GALAKSI 2026**

- **Kategori:** C
- **Tim:** STUROTECH
- **Perguruan Tinggi:** Universitas Indonesia
- **Status proyek:** Siap dinilai

---

## 1. Ringkasan Proyek

Dalam proyek tim lintas divisi (*code*, *ui/ux*, *qa & docs*, *strategy*), tim sering menghadapi tiga kendala utama: **ketimpangan beban kerja tidak terlihat** hingga mendekati tenggat waktu, **progres aktual kabur** karena status *Doing* sering disamakan dengan *To Do* atau *Done*, serta **alat manajemen yang terasa kaku** sehingga anggota tim jarang memperbarui status maupun berdiskusi di konteks tugas.

**giTugas** hadir sebagai platform kolaborasi proyek tim bergaya *playful craft studio* yang menyatukan empat sudut pandang tersinkronisasi — **Members**, **Tasks**, **Calendar**, dan **Sheets** — dalam satu aplikasi web ringan. Pengguna (ketua tim, anggota lintas divisi, dan evaluator jadwal) dapat membagi penugasan, melacak progres berbobot (*Done* 100%, *Doing* 45%, *To Do* 0%), mendeteksi beban kerja berlebih atau *blocker* secara visual, membedakan *Deadline* dari *Suggested Finish*, serta menyimpan seluruh perubahan secara otomatis melalui `localStorage` tanpa perlu konfigurasi backend.

---

## 2. Kategori Studi Kasus

Pilih satu kategori yang sesuai:

- **A. Business & Enterprise Digitalization:** digitalisasi proses bisnis, produk, transaksi, dan persediaan.
- **B. Organizational Management & Governance:** pengajuan layanan, persetujuan, dan pemantauan administrasi organisasi.
- **C. Collaborative Digital Enterprise Platform:** manajemen proyek, kolaborasi, pembagian tugas, dan ringkasan aktivitas.

**Kategori terpilih:** **Kategori C — Collaborative Digital Enterprise Platform**, karena **giTugas** berfokus penuh pada kolaborasi proyek tim lintas divisi, pembagian penugasan kerja, pelacakan progres berbobot secara *real-time*, deteksi beban kerja/*blocker*, diskusi komentar kontekstual, serta ringkasan aktivitas tim melalui 4 tampilan terintegrasi.

---

## 3. Fitur Utama

| No. | Fitur | Peran pengguna | Keterangan |
| --- | --- | --- | --- |
| 1 | Navigasi ke fitur utama | Semua pengguna | Header persisten dengan wordmark **giTugas**, navigasi pill 4 tab (**Members**, **Tasks**, **Calendar**, **Sheets**), *project switcher*, tombol tambah tugas, *floating progress bar*, dan tombol **Reset Demo**. |
| 2 | Pengelompokan & penyaringan tampilan data | Ketua tim, Anggota, Evaluator | Tab **Sheets** menyediakan 3 mode pengelompokan instan (**By Person**, **By Tasks**, **By Division**) serta tab **Calendar** untuk melihat tugas berdasarkan tanggal terpilih. |
| 3 | Papan *Sticky Notes* & siklus status tugas | Anggota & Ketua tim | Papan interaktif untuk menambah tugas baru (judul, deskripsi, *assignee*, prioritas, estimasi jam, *deadline*, *suggested finish*, dan *flag blocker*), mengganti tahap cepat (`To Do` → `Doing` → `Done` → `To Do`), serta berdiskusi melalui kolom komentar di modal detail tugas. |
| 4 | Kartu *Members*, *Weighted Progress %* & deteksi beban kerja | Ketua tim & Semua pengguna | Menampilkan avatar *cutout* anggota, persentase progres berbobot (*Done* 100%, *Doing* 45%, *To Do* 0%), penghitung komentar aktif, dan titik status bercahaya hijau/merah (*On track* / *Needs attention*) saat anggota mengalami *overload* atau memiliki *blocker* aktif. |
| 5 | Kalender Dual-Marker (*Deadline* vs *Suggested Finish*) | Evaluator jadwal & Semua pengguna | Kalender Desember 2026 dengan penanda **Deadline** (biru, ikon bendera), **Suggested Finish** (kuning, ikon petir), dan **Done** (hijau, ikon centang) agar tim tidak baru selesai tepat di hari-H. |
| 6 | Persistensi lokal & *Reset Demo* | Semua pengguna / Juri | Seluruh perubahan tersimpan otomatis di browser melalui `localStorage` (`gitugas_ikea_v3`) dengan tombol **Reset** untuk mengembalikan data contoh ke kondisi awal. |

---

## 4. Teknologi yang Digunakan

- **Teknologi frontend:** HTML5, CSS3, TypeScript 5.8 (`strict: true`), **React 19**, **Vite 6** (`base: './'`), **Tailwind CSS v4** (`@tailwindcss/vite`), dan **Lucide React** (ikon antarmuka).
- **Sumber data:** Data simulasi terstruktur (*seed data*) pada `src/data.ts` dengan persistensi penuh di sisi klien menggunakan Web `localStorage` API (`gitugas_ikea_v3`), sehingga seluruh alur utama dapat langsung dicoba tanpa backend.
- **Hosting:** **Cloudflare Workers** (aset statis global dengan HTTPS otomatis melalui `cf deploy ./dist`) — https://gitugas.aldebaran26adhitya.workers.dev.

---

## 5. Alur Pengguna

1. **Memantau tim (tab *Members*):** Pengguna melihat kartu profil tiap anggota lengkap dengan persentase progres berbobot, titik status beban kerja/*blocker* (hijau/merah), dan jumlah komentar. Klik kartu membuka modal ringkasan tugas anggota tersebut.
2. **Mengelola papan tugas (tab *Tasks*):** Pengguna meninjau *sticky notes* tugas, lalu menekan tombol transisi status (`To Do` → `Doing` → `Done`) untuk memperbarui tahap. Perubahan langsung tercermin pada *floating progress bar* dan seluruh tab lain.
3. **Berdiskusi pada tugas:** Klik judul tugas membuka modal detail untuk membaca deskripsi, melihat jadwal, dan mengirim komentar baru. Penghitung komentar pada kartu tugas dan kartu anggota ikut bertambah secara otomatis.
4. **Menambah tugas baru:** Pengguna menekan tombol tambah tugas di header atau papan, mengisi formulir (judul, deskripsi, penanggung jawab, prioritas, estimasi jam, *deadline*, *suggested finish*, dan status *blocker*), lalu menyimpan. Tugas langsung muncul di *Tasks*, *Calendar*, dan *Sheets*.
5. **Mengevaluasi jadwal (tab *Calendar*):** Pengguna memilih tanggal pada kalender Desember 2026 untuk melihat daftar tugas *Deadline* (biru) maupun *Suggested Finish* (kuning), serta memastikan tugas yang sudah selesai bertanda *Done* (hijau).
6. **Meninjau tabel terstruktur (tab *Sheets*):** Pengguna beralih di antara mode **By Person**, **By Tasks**, dan **By Division**, serta dapat mengubah status tugas langsung dari baris tabel.
7. **Mengulang skenario demo:** Pengguna dapat menekan tombol **Reset** pada menu header untuk mengembalikan seluruh data proyek ke kondisi semula.

---

## 6. Menjalankan Karya

**Prasyarat:** Node.js **v20+** (disarankan v22) dan **npm**.

```bash
git clone https://github.com/pabiantalvaro/gitugas.git
cd gitugas
npm install
npm run dev
```

Buka URL lokal yang ditampilkan terminal (biasanya `http://localhost:5173/`).

Perintah tambahan yang tersedia:

```bash
npm run build     # Pemeriksaan TypeScript (tsc --noEmit) & build produksi ke dist/
npm run preview   # Pratinjau hasil build produksi secara lokal
cf deploy ./dist  # Deploy hasil build statis ke Cloudflare Workers
```

---

## 7. Pengujian Fungsional

| Skenario | Hasil yang diharapkan | Hasil aktual | Status |
| --- | --- | --- | --- |
| Buka menu utama | Halaman tujuan tampil | Navigasi pill (**Members**, **Tasks**, **Calendar**, **Sheets**) berpindah halaman instan dan otomatis kembali ke posisi atas (*scroll to top*). | **Lulus** |
| Coba fitur utama | Hasil sesuai tugas pengguna | Tambah tugas, ubah *stage* lintas tab, komentar tugas, perpindahan proyek, *progress bar*, *localStorage*, dan *Reset Demo* berjalan sinkron dan tersimpan. | **Lulus** |
| Navigasi papan ketik | Fokus dapat diikuti | Seluruh tombol, tab (`role="tablist"`, `aria-selected`, `aria-current`), `<dialog>` modal, dan tombol `Escape` berfungsi dengan indikator `focus-visible` yang jelas. | **Lulus** |
| Tampilan mobile | Antarmuka responsif | Grid kartu, papan *sticky notes*, chip kode tugas di kalender, dan tabel **Sheets** beradaptasi rapi pada layar desktop maupun smartphone. | **Lulus** |

*(Build produksi `tsc --noEmit && vite build` lulus dengan **0 error dan 0 warning**.)*

---

## 8. Tautan Karya

- **Website yang sudah di-deploy:** https://gitugas.aldebaran26adhitya.workers.dev
- **Repository source code:** https://github.com/pabiantalvaro/gitugas
- **Video demo (maksimal 3 menit):** https://drive.google.com/file/d/1vfATfUazPy8ezIo9eOliP4QnQpgkfhf2/view?usp=sharing
- **Dokumen ringkasan PDF (3 sampai 5 halaman):** [`Dokumen_Ringkasan_Karya_giTugas.pdf`](Dokumen_Ringkasan_Karya_giTugas.pdf) *(4 halaman, sumber: [`DOKUMEN_RINGKASAN_KARYA.md`](DOKUMEN_RINGKASAN_KARYA.md))*

Pastikan seluruh tautan dapat diakses oleh dewan juri selama penjurian.

---

## 9. Akun Demonstrasi untuk Juri

Aplikasi **giTugas** **tidak memerlukan login maupun registrasi**. Seluruh fitur utama dapat langsung digunakan secara penuh menggunakan data contoh (*seed data*) yang tersedia saat membuka tautan live demo. Gunakan tombol **Reset** pada menu header kapan saja untuk mengembalikan data ke kondisi awal.

---

## 10. Tim Pengembang

| Nama | Peran | Status | Universitas |
| --- | --- | --- | --- |
| Fabian Alvaro Muhammad | UI/UX Researcher | Ketua Tim | Universitas Indonesia |
| Aldebaran Rahman Adhitya | DevOps Engineer | Anggota 1 | Universitas Indonesia |
| Muhammad Garuda Kusuma Putra | Backend Engineer | Anggota 2 | Universitas Indonesia |

*(Tidak ada NIM, nomor telepon, maupun data identitas pribadi sensitif yang dicantumkan pada repositori publik ini.)*

---

## 11. Lisensi dan Atribusi

- **Lisensi Karya:** Hak cipta © 2026 Tim STUROTECH — Universitas Indonesia. Dibuat untuk keperluan kompetisi **AXIS 2026 / GALAKSI 2026**.
- **Library & Framework:**
  - [React](https://react.dev/) (MIT License)
  - [Vite](https://vite.dev/) (MIT License)
  - [TypeScript](https://www.typescriptlang.org/) (Apache-2.0 License)
  - [Tailwind CSS](https://tailwindcss.com/) (MIT License)
  - [Lucide React](https://lucide.dev/) (ISC License)
- **Tipografi:** [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk), [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans), dan [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) melalui Google Fonts.
- **Aset Visual:** Seluruh aset gambar avatar pada `public/avatars/` digunakan semata-mata sebagai ilustrasi prototipe/demonstrasi non-komersial dalam konteks kompetisi.

---

**AXIS 2026**  
*Where Innovation Meets Web Technology.*
