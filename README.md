# Excelish LMS v2

**Excelish LMS v2** adalah platform *Learning Management System* (LMS) modern yang dibangun ulang dari awal dengan antarmuka **Dark Mode Glassmorphism**, animasi transisi halus (**Motion**), dan *smooth scrolling* (**Lenis**). Aplikasi ini menggabungkan manajemen tugas belajar (*to-do list*), perpustakaan modul PDF, latihan soal interaktif dengan pembahasan, serta manajemen pengguna berbasis peran (*Role-Based Access Control*).

---

## Daftar Isi

- [Fitur Utama & Hak Akses (RBAC)](#fitur-utama--hak-akses-rbac)
- [Tech Stack](#tech-stack)
- [Design System & Style Guide](#design-system--style-guide)
- [Struktur Folder Proyek](#struktur-folder-proyek)
- [Skema Database & Keamanan](#skema-database--keamanan)
- [Instalasi & Setup Lokal](#instalasi--setup-lokal)
- [Reset Database & Seed Default](#reset-database--seed-default)
- [Akun Demo & Data Bawaan](#akun-demo--data-bawaan)
- [Daftar Script NPM](#daftar-script-npm)
- [Deployment ke Vercel](#deployment-ke-vercel)

---

## Fitur Utama & Hak Akses (RBAC)

| Fitur / Modul | User (Siswa) | Admin |
| :--- | :---: | :---: |
| **Autentikasi** (Login, Register, Toggle Password) | Akses penuh | Akses penuh |
| **Dashboard Analitik** | Progres task pribadi & grafik riwayat skor kuis | Metrik total user, modul, kuis, & rata-rata skor platform |
| **To-Do List (Task)** | **CRUD** (tambah, edit, filter, toggle status cepat, hapus) | **CRUD** task pribadi + baca semua task untuk analitik |
| **Modul Pembelajaran (PDF)** | Cari, filter kategori, baca PDF di modal preview, & unduh | **CRUD** modul + unggah/ganti/hapus PDF ke Supabase Storage |
| **Latihan Soal (Quizzes)** | Mengerjakan kuis, navigasi nomor soal, skor otomatis, & pembahasan | **CRUD** paket soal & **CRUD** butir pertanyaan + kunci jawaban |
| **Manajemen User** | Tidak ada akses (otomatis redirect ke `/dashboard`) | **CRUD** akun user, ubah role, & reset password via Edge Function |

---

## Tech Stack

- **Frontend:** React 19, Vite, JavaScript (ES Modules)
- **Routing:** React Router DOM
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animasi & Scroll:** Motion (`motion/react`) & Lenis (`lenis`)
- **Visualisasi Data:** Recharts
- **Ikon:** Lucide React
- **Backend as a Service:** Supabase (PostgreSQL, Auth, Row Level Security, Storage, Edge Functions, Supabase CLI)
- **Deployment:** Vercel (SPA routing via `vercel.json`)

---

## Design System & Style Guide

Excelish LMS v2 menggunakan konsep **Dark Mode Tech Theme** dengan latar belakang *deep obsidian*, pendar cahaya (*ambient glow*) biru-sian, permukaan kaca semi-transparan (*glassmorphism*), dan tipografi geometris agar tampilan terasa elegan, modern, dan tidak kaku.

### 1. Palet Warna

| Token / Peran | Kode Hex / Nilai | Penggunaan |
| :--- | :--- | :--- |
| **Canvas Base** | `#030712` | Latar belakang utama halaman (*deep obsidian*) |
| **Canvas Elevated** | `#070E1D` | Fixed sidebar, header mobile, dan header modal |
| **Surface Glass** | `rgba(13, 22, 40, 0.65)` | Kartu konten, tabel, dan panel grafik (`backdrop-blur-xl`) |
| **Surface Hover** | `rgba(17, 30, 54, 0.80)` | Status *hover* kartu dan baris interaktif |
| **Border Subtle** | `rgba(255, 255, 255, 0.08)` | Garis pemisah tipis agar struktur tetap tegas |
| **Border Glow** | `rgba(56, 189, 248, 0.35)` | Sorotan border biru-sian saat aktif atau *hover* |
| **Primary Brand** | `#2563EB` → `#0891B2` | Gradien tombol CTA utama dan *progress bar* |
| **Accent Cyan** | `#38BDF8` (`sky-400`) | Ikon aktif, tautan, badge, dan sorotan angka |
| **Text Primary** | `#F8FAFC` (`slate-50`) | Judul utama dan konten inti |
| **Text Secondary** | `#94A3B8` (`slate-400`) | Deskripsi, subjudul, dan label pendukung |
| **Text Muted** | `#64748B` (`slate-500`) | Placeholder input dan metadata minor |
| **Semantic Colors** | Emerald `#10B981` · Amber `#F59E0B` · Rose `#F43F5E` | Status selesai / *in progress* / *overdue* / benar & salah |

### 2. Tipografi

- **Display / Heading:** `Plus Jakarta Sans` (weight `600–800`, `tracking-tight`). Judul utama menggunakan aksen gradien `.text-gradient`.
- **Body / UI:** `Inter` (weight `400–700`) untuk keterbacaan optimal pada kontras terang di atas gelap.
- **Angka & Metrik:** Menggunakan `tabular-nums` agar angka statistik, nomor soal, dan persentase tetap sejajar.

### 3. Reusable Utility Classes (`src/index.css`)

- `.glass-card` — Kartu kaca buram dengan border tipis dan *inner top highlight*.
- `.glass-card-hover` — Efek *border glow* biru-sian dan bayangan lembut saat *hover*.
- `.btn-primary` — Tombol CTA gradien biru-sian dengan efek tekan `active:scale-[0.98]`.
- `.btn-secondary` — Tombol sekunder transparan (`bg-white/[0.04]`) dengan border halus.
- `.input-dark` — Input, textarea, dan select bertema gelap dengan fokus ring `sky-500/20`.
- `.text-gradient` — Gradien teks putih ke *sky/cyan* untuk judul utama halaman.

### 4. Aturan Layout, Motion & Smooth Scroll

- **Fixed Sidebar:** Pada desktop (`lg:`), sidebar dikunci penuh setinggi layar (`fixed inset-y-0 left-0 w-64 h-screen`) dengan `lg:pl-64` pada kontainer utama agar menu tidak ikut turun saat halaman panjang di-scroll.
- **Portal Modal:** Seluruh modal dibungkus `ModalShell` menggunakan `createPortal(..., document.body)` agar backdrop gelap selalu menutupi 100% layar (termasuk di atas sidebar), mendukung penutupan via tombol `Esc`, dan memiliki `data-lenis-prevent`.
- **Motion Primitives (`src/components/ui/MotionPrimitives.jsx`):**
  - Kurva easing standar: `[0.22, 1, 0.36, 1]` (*smooth ease-out*).
  - `PageTransition`: Transisi *fade + slide-up* halus pada setiap halaman.
  - `StaggerContainer` & `StaggerItem`: Animasi kemunculan bertahap (`0.06s`) untuk kartu KPI, modul, dan paket soal.
  - Indikator menu aktif sidebar menggunakan `layoutId="sidebar-active-pill"`.
- **Lenis Smooth Scroll (`src/components/ui/SmoothScroll.jsx`):** Aktif secara global di dalam `<BrowserRouter>` dengan durasi inersia `1.1` dan otomatis kembali ke posisi atas saat berpindah rute.

---

## Struktur Folder Proyek

```text
excelish-lms-v2/
├── public/
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   └── UserFormModal.jsx
│   │   ├── dashboard/
│   │   │   ├── StatCard.jsx
│   │   │   └── TaskSection.jsx
│   │   ├── guards/
│   │   │   └── RouteGuards.jsx
│   │   ├── layout/
│   │   │   └── MainLayout.jsx
│   │   ├── modules/
│   │   │   ├── ModuleFormModal.jsx
│   │   │   └── PdfPreviewModal.jsx
│   │   ├── quizzes/
│   │   │   └── QuizFormModal.jsx
│   │   └── ui/
│   │       ├── MotionPrimitives.jsx
│   │       ├── PasswordInput.jsx
│   │       └── SmoothScroll.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useDashboardStats.js
│   │   ├── useModules.js
│   │   ├── useQuizzes.js
│   │   ├── useTasks.js
│   │   └── useUsers.js
│   ├── lib/
│   │   └── supabase.js
│   ├── pages/
│   │   ├── admin/
│   │   │   └── ManageUsers.jsx
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── dashboard/
│   │   │   └── Dashboard.jsx
│   │   ├── modules/
│   │   │   └── Modules.jsx
│   │   └── quizzes/
│   │       ├── ManageQuestions.jsx
│   │       ├── QuizRunner.jsx
│   │       └── Quizzes.jsx
│   ├── App.jsx
│   ├── index.css
│   └── main.tsx / main.jsx
├── supabase/
│   ├── functions/
│   │   └── admin-users/
│   │       └── index.ts
│   ├── migrations/
│   │   └── *_init_excelish_v2.sql
│   ├── modules/
│   │   ├── MODUL AJAR GRAMMAR EXCELISH.pdf
│   │   ├── MODUL AJAR VOCABULARY EXCELISH part 1.pdf
│   │   └── MODUL AJAR VOCABULARY EXCELISH part 2.pdf
│   ├── scripts/
│   │   └── manage-seed.js
│   ├── config.toml
│   └── seed.sql
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Skema Database & Keamanan

Seluruh struktur database dikelola sebagai *Database as Code* di folder `supabase/migrations/`.

### Tabel Utama
1. **`profiles`** — Profil user (`id`, `full_name`, `email`, `role`: `'admin' | 'user'`). Terisi otomatis lewat trigger `on_auth_user_created`.
2. **`tasks`** — To-do list user (`user_id`, `title`, `description`, `status`: `'todo' | 'in_progress' | 'done'`, `due_date`).
3. **`modules`** — Daftar modul pembelajaran (`title`, `description`, `category`, `file_url`, `created_by`).
4. **`quizzes`** — Paket latihan soal (`module_id`, `title`, `description`).
5. **`questions`** — Butir pertanyaan pilihan ganda (`quiz_id`, `question_text`, `options` JSONB, `correct_option_index`, `explanation`, `order_index`).
6. **`quiz_attempts`** — Riwayat pengerjaan dan skor (`user_id`, `quiz_id`, `score`, `total_correct`, `total_questions`, `completed_at`).

### Keamanan (RLS, Storage, & Edge Function)
- **Row Level Security (RLS):** Aktif di seluruh 6 tabel. Fungsi helper `public.is_admin()` (`SECURITY DEFINER`) mencegah *infinite recursion* saat mengecek role.
- **Storage Bucket `modules`:** Semua user terautentikasi dapat membaca/mengunduh PDF; hanya Admin yang dapat mengunggah, mengganti, dan menghapus file.
- **Edge Function `admin-users`:** Menangani operasi `create`, `update`, dan `delete` akun di `auth.users` menggunakan `SUPABASE_SERVICE_ROLE_KEY` di sisi server setelah memverifikasi JWT dan role `admin` pemanggil.

---

## Instalasi & Setup Lokal

### Prasyarat
- Node.js v20 atau lebih baru (mendukung flag `--env-file`)
- Akun & proyek kosong di [Supabase](https://supabase.com)

### Langkah Setup

1. **Clone repositori & install dependencies**
   ```bash
   git clone https://github.com/arapa14/excelish-lms-v2.git
   cd excelish-lms-v2
   npm install
   ```

2. **Konfigurasi Environment Variables**
   Buat file `.env.local` di root proyek (pastikan tidak di-commit ke Git):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
   > **Penting:** `SUPABASE_SERVICE_ROLE_KEY` hanya digunakan oleh script lokal `manage-seed.js`. Jangan pernah memberi awalan `VITE_` atau memasukkannya ke variabel frontend Vercel.

3. **Hubungkan Supabase CLI ke Proyek**
   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF_ID
   ```

4. **Deploy Edge Function untuk Manajemen User**
   ```bash
   npx supabase functions deploy admin-users --no-verify-jwt
   ```

5. **Push Schema, Seed Data, & Upload 3 PDF Default**
   ```bash
   npm run db:reset
   ```

6. **Jalankan Server Development**
   ```bash
   npm run dev
   ```

---

## Reset Database & Seed Default

Untuk mengembalikan database, storage, dan akun demo ke kondisi awal kapan saja, pastikan 3 file PDF default berada di `supabase/modules/`, lalu jalankan:

```bash
npm run db:reset
```

Perintah tersebut otomatis menjalankan:
1. `npm run db:clean` — Menghapus seluruh file di bucket Storage `modules` dan menghapus seluruh akun di `auth.users`.
2. `npx supabase db reset --linked --yes` — Mereset schema remote, menjalankan ulang migrasi, dan mengeksekusi `supabase/seed.sql`.
3. `npm run db:seed` — Mengunggah ulang 3 PDF default ke `modules/default/...`, membuat ulang akun Admin & Siswa, serta mengisi task bawaan siswa.

---

## Akun Demo & Data Bawaan

### Akun Demo
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@excelish.test` | `Password123!` |
| **User (Siswa)** | `student@excelish.test` | `Password123!` |

### Modul & Paket Soal Default
1. **Modul Ajar Grammar Excelish** → *Latihan Grammar Excelish (Level 1–3)* (6 soal)
2. **Modul Ajar Vocabulary Excelish Part 1** → *Latihan Vocabulary Excelish Part 1* (6 soal)
3. **Modul Ajar Vocabulary Excelish Part 2** → *Latihan Vocabulary Excelish Part 2* (6 soal)

---

## Daftar Script NPM

| Perintah | Deskripsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Vite |
| `npm run build` | Membuild aplikasi untuk produksi ke folder `dist/` |
| `npm run preview` | Menjalankan preview hasil build produksi secara lokal |
| `npm run lint` | Menjalankan pengecekan ESLint pada seluruh proyek |
| `npm run db:clean` | Membersihkan file di Storage `modules` dan seluruh user Auth |
| `npm run db:seed` | Mengunggah 3 PDF default dan membuat akun demo + task awal |
| `npm run db:reset` | Reset total database remote, migrasi, seed SQL, PDF, & akun demo |

---

## Deployment ke Vercel

1. Hubungkan repositori GitHub `excelish-lms-v2` ke dashboard Vercel.
2. Pastikan file `vercel.json` tersedia di root proyek untuk menangani *client-side routing* (SPA).
3. Tambahkan **Environment Variables** berikut di pengaturan proyek Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Klik **Deploy**. Setiap *push* ke branch `main` akan otomatis memicu build dan deployment terbaru.