# Excelish LMS v2

Excelish LMS v2 adalah platform Learning Management System (LMS) modern yang dibangun ulang dari awal untuk menggabungkan manajemen tugas pribadi (*to-do list*), pembelajaran berbasis modul, dan latihan soal interaktif dalam satu antarmuka yang bersih.

## Fitur Utama

### User (Siswa)
- **Autentikasi:** Login dan registrasi akun berbasis Supabase Auth.
- **Dashboard Analitik & Task:** Visualisasi progres belajar, ringkasan nilai latihan soal, serta manajemen *to-do list* (CRUD Task).
- **Modul Pembelajaran:** Mengakses, membaca, dan mengunduh materi belajar (PDF).
- **Latihan Soal:** Mengerjakan kuis interaktif dengan penilaian otomatis dan riwayat skor.

### Admin
- **Manajemen Modul:** Tambah, ubah, dan hapus modul beserta unggah file PDF ke Supabase Storage.
- **Manajemen Latihan Soal:** Buat paket soal, kelola butir pertanyaan pilihan ganda, dan kunci jawaban.
- **Manajemen User:** Kelola daftar pengguna dan pengaturan *role* (`admin` / `user`).

## Tech Stack

- **Frontend:** React (Vite + TypeScript)
- **Styling:** Tailwind CSS, Lucide Icons
- **Routing:** React Router DOM
- **Backend & Database:** Supabase (PostgreSQL, Auth, Storage, RLS)
- **Deployment:** Vercel

## Instalasi & Pengembangan Lokal

1. **Clone repositori**
   ```bash
   git clone [https://github.com/username/excelish-lms-v2.git](https://github.com/username/excelish-lms-v2.git)
   cd excelish-lms-v2