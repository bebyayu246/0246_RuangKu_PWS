# Welcome to RuangKu! 🏢

Solusi digital untuk mempermudah mahasiswa, dosen, dan organisasi kampus dalam mencari serta meminjam ruangan di Fakultas Pertanian dan Teknik (Fapertek), Universitas Muhammadiyah Yogyakarta (UMY).

---

## 🌷 About RuangKu

RuangKu merupakan aplikasi peminjaman ruangan yang dikembangkan untuk membantu pengguna melihat ketersediaan ruangan tanpa harus datang langsung ke gedung Fapertek.

Melalui RuangKu, pengguna dapat melihat informasi gedung, ruangan, fasilitas, jadwal penggunaan, serta mengajukan peminjaman ruangan secara digital.

Pada proyek Pengembangan Web Service (PWS), RuangKu dikembangkan dengan memanfaatkan backend dari proyek Pengembangan Aplikasi Mobile (PAM) sebagai dasar pengembangan sistem. Backend tersebut akan disesuaikan kembali dengan kebutuhan Web Service, mulai dari pengelolaan database, pengembangan REST API, autentikasi, dokumentasi API, integrasi frontend, hingga deployment.

---

## ✨ Main Features ✨

🔐 Registrasi dan login pengguna.

👤 Autentikasi menggunakan JSON Web Token (JWT).

🔑 Pengelolaan Access Token dan Refresh Token.

👥 Pembagian hak akses User dan Admin.

🏢 Pengelolaan informasi gedung Fapertek.

🚪 Pengelolaan informasi dan detail ruangan.

🪑 Pengelolaan fasilitas ruangan.

🔗 Pengelolaan relasi fasilitas dan ruangan.

📅 Pengelolaan jadwal penggunaan ruangan.

🔎 Pencarian dan pengecekan ketersediaan ruangan.

📝 Pengajuan peminjaman ruangan.

✏️ Perubahan data pengajuan peminjaman.

✅ Persetujuan dan penolakan peminjaman oleh Admin.

❌ Pembatalan peminjaman ruangan.

🔔 Notifikasi status peminjaman.

📖 Riwayat peminjaman ruangan.

👤 Pengelolaan profil pengguna.

🛡️ Validasi data dan penanganan kesalahan API.

📚 Dokumentasi REST API menggunakan Swagger.

🌐 Integrasi frontend dengan backend.

🚀 Deployment Web Service.

> Fitur di atas merupakan cakupan dan rencana pengembangan RuangKu PWS. Implementasi dan pengujian akan dilakukan secara bertahap sesuai kebutuhan tugas.

---

## 🛠️ Technologies

| Technology | Description |
|---|---|
| 🟢 Node.js | JavaScript Runtime |
| 🚀 Express.js | Backend Framework |
| 🐬 MySQL | Database pada backend awal PAM |
| 🐘 PostgreSQL | Target Database PWS |
| 🔗 Sequelize | Object Relational Mapping (ORM) |
| 🔑 JWT | Authentication |
| 🔒 Bcrypt | Password Hashing |
| ⚙️ Dotenv | Environment Configuration |
| 📦 Express Validator | Input Validation |
| 🗄️ Supabase | Target Cloud Database |
| 📚 Swagger | API Documentation |
| ⚛️ React.js | Rencana Frontend Library |
| ⚡ Vite | Rencana Frontend Development Tool |
| 🎨 Tailwind CSS | Rencana UI Styling |
| 🔄 Axios | Rencana API Integration |
| ▲ Vercel | Target Deployment |
| 🐙 GitHub | Version Control |

Teknologi lanjutan akan disesuaikan dengan hasil pemeriksaan kebutuhan proyek PWS.

---

## 📂 Project Structure

```text
RuangKu/
│
├── config/
│   └── database.js
│
├── controllers/
│   ├── authController.js
│   ├── bookingController.js
│   ├── buildingController.js
│   ├── facilityController.js
│   ├── notificationController.js
│   ├── profileController.js
│   ├── roomController.js
│   ├── roomFacilityController.js
│   └── scheduleController.js
│
├── middleware/
│   └── authMiddleware.js
│
├── models/
│   ├── Booking.js
│   ├── Building.js
│   ├── Facility.js
│   ├── Notification.js
│   ├── Room.js
│   ├── RoomFacility.js
│   ├── Schedule.js
│   ├── User.js
│   ├── UserDevice.js
│   └── index.js
│
├── routes/
├── scripts/
├── services/
│
├── .gitignore
├── app.js
├── createTables.js
├── databaseTest.js
├── package.json
├── package-lock.json
└── server.js
```

Struktur di atas merupakan gambaran awal backend yang akan diperiksa dan disesuaikan selama pengembangan RuangKu PWS.

---

## 🚀 Installation & Setup

### 1. Clone repository

```bash
git clone https://github.com/bebyayu246/0246_RuangKu_PWS.git
```

### 2. Masuk ke folder project

```bash
cd 0246_RuangKu_PWS
```

### 3. Install dependencies

```bash
npm install
```

### 4. Konfigurasi environment

Buat file `.env` pada folder utama backend, kemudian sesuaikan konfigurasi database, autentikasi, dan environment lainnya berdasarkan kebutuhan backend.

Contoh konfigurasi:

```env
PORT=3000

DB_NAME=nama_database
DB_USER=nama_user
DB_PASSWORD=password_database
DB_HOST=localhost
DB_PORT=5432

JWT_SECRET=secret_key
REFRESH_TOKEN_SECRET=refresh_secret_key
```

Konfigurasi tersebut merupakan contoh awal dan akan disesuaikan dengan database serta kode backend PWS.

### 5. Jalankan server

```bash
npm run dev
```

### 6. Pengujian API

Pengujian endpoint REST API direncanakan menggunakan Postman dan Swagger UI setelah backend disesuaikan dengan kebutuhan proyek PWS.

---

## 📊 Development Progress

Berikut merupakan catatan perkembangan pengembangan proyek RuangKu PWS berdasarkan aktivitas harian dan riwayat Git Commit.

🗓️ Progres 28 Desember 2026 — Persiapan Proyek dan Konfigurasi GitHub

- Menentukan RuangKu sebagai proyek Pengembangan Web Service (PWS).
- Menyiapkan backend RuangKu dari proyek PAM sebagai dasar pengembangan PWS.
- Memeriksa struktur folder awal backend menggunakan Visual Studio Code.
- Memeriksa ketersediaan folder konfigurasi, controller, middleware, model, routes, scripts, dan services.
- Memeriksa file konfigurasi utama backend seperti `app.js`, `server.js`, dan `database.js`.
- Memeriksa file `package.json` dan `package-lock.json` pada backend.
- Menginisialisasi Git pada folder backend menggunakan `git init`.
- Mengatur branch utama Git menjadi `main`.
- Membuat repository GitHub dengan nama `0246_RuangKu_PWS`.
- Menghubungkan repository lokal dengan repository GitHub menggunakan remote origin.
- Memeriksa konfigurasi `.gitignore` agar folder dependensi dan file environment tidak ikut diunggah.
- Menyusun rencana pengunggahan file backend secara bertahap.
- Menyiapkan commit konfigurasi awal proyek RuangKu PWS.
- Menyiapkan commit konfigurasi dependensi backend.
- Memisahkan konfigurasi Firebase lama dari rencana pengembangan RuangKu PWS.
- Mengidentifikasi kebutuhan penyesuaian backend dari MySQL menuju PostgreSQL.
- Menyiapkan rencana pengembangan frontend RuangKu PWS.
- Menyiapkan dokumentasi progres harian pada file `README.md`.

🗓️ Progres 29 Desember 2026 — Pengembangan Frontend, Integrasi API, Migrasi Supabase, dan Swagger Docs

- Membangun fondasi frontend RuangKu menggunakan React.js, Vite, Tailwind CSS, Axios, React Router DOM, dan Lucide React.
- Menyatukan struktur frontend dan backend dalam satu proyek root dengan script `dev:client`, `dev:all`, `build`, dan `lint:client`.
- Menerapkan tema desain merah RuangKu (`#DC2626`) serta membuat komponen UI reusable (`Sidebar`, `Navbar`, `Button`, `Input`, `Card`, `Badge`, `Modal`, `SearchBar`, `Table`, `Loading`, `EmptyState`, `ErrorMessage`, `PageHeader`, `StatCard`, `ConfirmDialog`).
- Membuat halaman autentikasi (`Login` dan `Register`), layout responsif User dan Admin, serta seluruh halaman fitur User (Dashboard, Gedung, Ruangan, Detail Ruangan, Pengajuan Peminjaman, Riwayat Peminjaman, Notifikasi, Profil).
- Membuat seluruh halaman manajemen Admin (Dashboard Admin, Kelola Gedung, Kelola Ruangan + Fasilitas Ruangan, Kelola Fasilitas, Kelola Jadwal, Kelola Peminjaman, Profil Admin).
- Mengintegrasikan seluruh halaman frontend dengan REST API backend RuangKu, termasuk penanganan JWT Access Token, Refresh Token otomatis, dan pembatasan akses berbasis role (`ProtectedRoute`).
- Menambahkan validasi kesesuaian nama ruangan dengan gedung, batas tanggal peminjaman minimal hari ini, penguncian pembatalan jika sudah disetujui admin, validasi alasan penolakan admin, serta auto-logout idle 5 menit khusus user.
- Memigrasikan koneksi database Sequelize dari MySQL lokal ke PostgreSQL cloud menggunakan **Supabase** (`pg` dan `pg-hstore`) dan membuat seluruh tabel melalui `createTables.js`.
- Menambahkan dokumentasi REST API interaktif menggunakan **Swagger / OpenAPI** pada endpoint `/api-docs` dan `/api-docs.json` lengkap dengan autentikasi Bearer Token.
- Menyiapkan konfigurasi deployment **Vercel** (`vercel.json` dan `api/index.js`) serta penyajian build frontend (`dist/`) di Express.
- Menguji aplikasi secara menyeluruh (lint, build produksi, koneksi Supabase, dan endpoint `/api/health` serta `/api-docs`).

