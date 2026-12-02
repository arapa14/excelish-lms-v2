<div align="center">

# 📘 Excelish LMS v2

**Belajar, latihan, dan atur tugas dalam satu tempat.**

Platform Learning Management System modern yang menggabungkan *to-do list* pribadi, modul pembelajaran PDF, dan latihan soal interaktif dengan analitik progres belajar.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com)

[Demo](#-demo) · [Fitur](#-fitur) · [Arsitektur](#-arsitektur) · [Memulai](#-memulai) · [Deployment](#-deployment) · [Roadmap](#-roadmap)

</div>

---

## 📑 Daftar Isi

- [Tentang Proyek](#-tentang-proyek)
- [Demo](#-demo)
- [Fitur](#-fitur)
- [Tech Stack](#-tech-stack)
- [Arsitektur](#-arsitektur)
  - [Hak Akses (RBAC)](#hak-akses-rbac)
  - [Skema Database](#skema-database)
  - [Struktur Folder](#struktur-folder)
  - [Routing](#routing)
- [Memulai](#-memulai)
- [Setup Supabase](#-setup-supabase)
- [Scripts](#-scripts)
- [Deployment](#-deployment)
- [Keamanan](#-keamanan)
- [Roadmap](#-roadmap)
- [Kontribusi](#-kontribusi)
- [Lisensi](#-lisensi)

---

## 🎯 Tentang Proyek

Excelish LMS v2 adalah pembangunan ulang dari awal dari versi pertama. Fokusnya sederhana: satu aplikasi yang membantu siswa **belajar dari modul**, **menguji pemahaman lewat latihan soal**, dan **mengatur tugas harian**, sementara admin dapat mengelola seluruh konten dan pengguna.

**Yang berubah di v2**

- Arsitektur baru dengan pemisahan peran **Admin** dan **User** yang tegas (RBAC).
- Keamanan berbasis **Row Level Security (RLS)** di sisi database, bukan hanya di UI.
- Dashboard analitik yang menampilkan progres task dan riwayat skor latihan soal.
- Struktur kode yang lebih rapi: guards, context, dan custom hooks per fitur.

---

## 🖼 Demo

> Ganti bagian ini dengan tautan dan tangkapan layar setelah aplikasi di-deploy.

| | |
|---|---|
| **Live demo** | `https://excelish-lms.vercel.app` |
| **Akun admin (demo)** | `admin@example.com` / `********` |
| **Akun user (demo)** | `user@example.com` / `********` |

| Dashboard | Modul | Latihan Soal |
|:---:|:---:|:---:|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Modul](docs/screenshots/modules.png) | ![Quiz](docs/screenshots/quiz.png) |

---

## ✨ Fitur

### 👤 User (Siswa)

| Fitur | Deskripsi |
|---|---|
| 🔐 **Autentikasi** | Registrasi dan login dengan Supabase Auth. |
| 📊 **Dashboard** | Grafik rata-rata skor, jumlah latihan selesai, dan ringkasan status task. |
| ✅ **To-Do List** | CRUD task pribadi dengan status `todo`, `in_progress`, `done` dan tenggat waktu. |
| 📚 **Modul** | Telusuri materi berdasarkan kategori, baca, dan unduh PDF. |
| 📝 **Latihan Soal** | Kerjakan kuis pilihan ganda, dapatkan skor otomatis, pembahasan, dan riwayat percobaan. |

### 🛠 Admin

| Fitur | Deskripsi |
|---|---|
| 📈 **Dashboard Admin** | Ringkasan total user, modul, paket soal, dan aktivitas terbaru. |
| 📂 **Kelola Modul** | Tambah, ubah, dan hapus modul, termasuk unggah PDF ke Supabase Storage. |
| 🧩 **Kelola Soal** | Buat paket soal dan butir pertanyaan (4 opsi, kunci jawaban, pembahasan). |
| 👥 **Kelola User** | Lihat, ubah role, dan hapus pengguna melalui Supabase Edge Function. |

---

## 🧰 Tech Stack

| Layer | Teknologi |
|---|---|
| **Frontend** | React 18, TypeScript, Vite |
| **Styling** | Tailwind CSS v4, Lucide Icons |
| **Routing** | React Router DOM |
| **Grafik** | Recharts |
| **Backend** | Supabase (PostgreSQL, Auth, Storage, Row Level Security, Edge Functions) |
| **Hosting** | Vercel |

---

## 🏗 Arsitektur

```mermaid
flowchart LR
    U[Browser<br/>React SPA] -->|anon key + JWT| S[(Supabase)]
    S --> A[Auth]
    S --> D[(PostgreSQL<br/>+ RLS)]
    S --> ST[Storage<br/>bucket: modules]
    U -->|invoke| E[Edge Function<br/>admin-users]
    E -->|service_role| A
    V[Vercel] -.hosting.-> U
```

### Hak Akses (RBAC)

| Fitur | User | Admin |
|---|:---:|:---:|
| Login / Register | ✅ | ✅ |
| Dashboard | Progres task & skor pribadi | Ringkasan sistem |
| Task / To-Do | CRUD milik sendiri | Milik sendiri |
| Modul | Baca & unduh | CRUD + unggah PDF |
| Latihan Soal | Mengerjakan & lihat riwayat | CRUD paket & butir soal |
| Manajemen User | ❌ | CRUD & kelola role |

### Skema Database

```mermaid
erDiagram
    profiles ||--o{ tasks : memiliki
    profiles ||--o{ modules : membuat
    profiles ||--o{ quiz_attempts : mengerjakan
    modules  ||--o{ quizzes : "punya (opsional)"
    quizzes  ||--o{ questions : berisi
    quizzes  ||--o{ quiz_attempts : dicoba

    profiles {
        uuid id PK "FK auth.users"
        text full_name
        text email
        text role "admin | user"
        timestamptz created_at
    }
    tasks {
        uuid id PK
        uuid user_id FK
        text title
        text description
        text status "todo | in_progress | done"
        date due_date
        timestamptz created_at
    }
    modules {
        uuid id PK
        text title
        text description
        text category
        text file_url "path di Storage"
        uuid created_by FK
        timestamptz created_at
    }
    quizzes {
        uuid id PK
        uuid module_id FK "nullable"
        text title
        text description
        timestamptz created_at
    }
    questions {
        uuid id PK
        uuid quiz_id FK "ON DELETE CASCADE"
        text question_text
        jsonb options "4 pilihan"
        int correct_option_index "0-3"
        text explanation
    }
    quiz_attempts {
        uuid id PK
        uuid user_id FK
        uuid quiz_id FK
        numeric score
        int total_correct
        int total_questions
        timestamptz completed_at
    }
```

### Struktur Folder

```text
excelish-lms-v2/
├── public/
├── supabase/
│   ├── migrations/            # SQL: tabel, trigger, RLS, storage policy
│   └── functions/
│       └── admin-users/       # Edge Function (service_role) untuk CRUD user
├── src/
│   ├── components/
│   │   ├── ui/                # Button, Card, Modal, Input, dll.
│   │   ├── layout/            # Sidebar, Navbar, MainLayout
│   │   └── guards/            # ProtectedRoute, AdminRoute
│   ├── context/
│   │   └── AuthContext.tsx    # Session, user, dan role
│   ├── hooks/                 # useTasks, useModules, useQuizzes, ...
│   ├── lib/
│   │   └── supabase.ts        # Supabase client
│   ├── pages/
│   │   ├── auth/              # Login, Register
│   │   ├── dashboard/         # Dashboard (analitik + task)
│   │   ├── modules/           # ModuleList, ModuleDetail
│   │   ├── quizzes/           # QuizList, QuizRunner
│   │   └── admin/             # ManageUsers (+ aksi admin di halaman modul & soal)
│   ├── types/
│   │   └── database.ts        # Tipe TypeScript untuk tabel
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── vercel.json
└── package.json
```

### Routing

| Path | Halaman | Akses |
|---|---|---|
| `/login` | Login | Publik |
| `/register` | Register | Publik |
| `/dashboard` | Dashboard & task | Login |
| `/modules` | Daftar modul | Login |
| `/modules/:id` | Detail modul | Login |
| `/quizzes` | Daftar latihan soal | Login |
| `/quizzes/:id` | Mengerjakan kuis | Login |
| `/admin/users` | Manajemen user | **Admin** |

---

## 🚀 Memulai

### Prasyarat

- [Node.js](https://nodejs.org) 20 atau lebih baru
- Akun [Supabase](https://supabase.com) (paket gratis cukup)
- (Opsional) [Supabase CLI](https://supabase.com/docs/guides/cli) untuk migrasi dan Edge Function

### Instalasi

```bash
# 1. Clone repositori
git clone https://github.com/username/excelish-lms-v2.git
cd excelish-lms-v2

# 2. Install dependencies
npm install

# 3. Salin template environment
cp .env.example .env.local
```

### Environment Variables

Isi `.env.local` dengan kredensial dari **Supabase Dashboard → Project Settings → API**:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

> ⚠️ Jangan pernah menaruh `service_role` key di frontend atau di variabel berawalan `VITE_`.

### Jalankan

```bash
npm run dev
```

Buka `http://localhost:5173`.

---

## 🗄 Setup Supabase

1. **Buat tabel, trigger, dan RLS**: jalankan SQL di folder `supabase/migrations/` melalui SQL Editor (atau `supabase db push`).
2. **Trigger auto-profile**: setiap user baru di `auth.users` otomatis dibuatkan baris di `profiles` dengan role `user`.
3. **Storage**: buat bucket `modules` untuk file PDF, lalu pasang policy:
   - Semua user login boleh **membaca**.
   - Hanya admin yang boleh **mengunggah, mengubah, dan menghapus**.
4. **Jadikan akun pertama sebagai admin**:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'emailkamu@example.com';
   ```
5. **Edge Function untuk CRUD user** (karena `auth.users` tidak bisa dimodifikasi dengan anon key):
   ```bash
   supabase functions deploy admin-users
   supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
   Fungsi ini wajib memverifikasi bahwa pemanggil memiliki role `admin` sebelum melakukan aksi apa pun.

---

## 📜 Scripts

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan development server |
| `npm run build` | Build produksi ke folder `dist/` |
| `npm run preview` | Pratinjau hasil build secara lokal |
| `npm run lint` | Menjalankan ESLint |

---

## ☁️ Deployment

Proyek ini siap di-deploy ke **Vercel**. File `vercel.json` sudah menangani *client-side routing* agar refresh di route seperti `/dashboard` tidak menghasilkan 404.

1. Push repositori ke GitHub.
2. Di Vercel, pilih **Add New → Project** lalu impor repositori.
3. Framework akan terdeteksi otomatis sebagai **Vite**.
4. Tambahkan Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Klik **Deploy**.
6. Di Supabase, buka **Authentication → URL Configuration** dan tambahkan domain Vercel kamu ke *Site URL* dan *Redirect URLs*.

---

## 🔒 Keamanan

- **RLS aktif di semua tabel.** User hanya bisa membaca dan mengubah `tasks` dan `quiz_attempts` miliknya sendiri; operasi tulis pada `modules`, `quizzes`, dan `questions` hanya untuk admin.
- **Route guard di frontend hanya untuk UX.** Penegakan akses sebenarnya ada di RLS dan Edge Function.
- **`service_role` key** hanya disimpan sebagai secret di Edge Function.
- Role dibaca dari tabel `profiles`, bukan dari data yang bisa diubah user sendiri.

---

## 🗺 Roadmap

- [x] Rancangan arsitektur, skema, dan RBAC
- [ ] Setup proyek (Vite, Tailwind, Supabase, Vercel)
- [ ] Migrasi SQL: tabel, trigger auto-profile, RLS
- [ ] AuthContext, ProtectedRoute, AdminRoute
- [ ] Halaman Login & Register
- [ ] Dashboard (analitik + task widget)
- [ ] Modul (list, detail, CRUD admin, unggah PDF)
- [ ] Latihan soal (runner, skor, riwayat, CRUD admin)
- [ ] Manajemen user (Edge Function)
- [ ] Toggle bahasa (ID / EN)
- [ ] Dark mode
- [ ] Ekspor riwayat nilai ke CSV

---

## 🤝 Kontribusi

1. Fork repositori ini
2. Buat branch fitur: `git checkout -b feat/nama-fitur`
3. Commit perubahan: `git commit -m "feat: tambah nama-fitur"`
4. Push ke branch: `git push origin feat/nama-fitur`
5. Buka Pull Request

Gunakan format [Conventional Commits](https://www.conventionalcommits.org) agar riwayat commit mudah dibaca.

---

## 📄 Lisensi

Didistribusikan di bawah lisensi **MIT**. Lihat berkas `LICENSE` untuk detail.

---

<div align="center">

Dibuat dengan ☕ dan React.

</div>