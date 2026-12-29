# Welcome to RuangKu! 🏢

Solusi digital untuk mempermudah mahasiswa, dosen, dan organisasi kampus dalam mencari serta meminjam ruangan di Fakultas Pertanian dan Teknik (Fapertek), Universitas Muhammadiyah Yogyakarta (UMY).

---

## 🌷 About RuangKu

RuangKu merupakan aplikasi peminjaman ruangan berbasis web yang dikembangkan untuk membantu pengguna melihat ketersediaan ruangan tanpa harus datang langsung ke gedung Fapertek.

Melalui RuangKu, pengguna dapat melihat informasi gedung, ruangan, fasilitas, jadwal penggunaan, serta mengajukan peminjaman ruangan secara digital.

Pada proyek Pengembangan Web Service (PWS), RuangKu dikembangkan dari proyek Pengembangan Aplikasi Mobile (PAM) dengan melakukan penyesuaian backend, migrasi database ke PostgreSQL, pengembangan REST API, autentikasi dan otorisasi, dokumentasi API, integrasi frontend, serta deployment aplikasi.

---

## ✨ Main Features ✨

### 🔐 Authentication & Authorization
- Registrasi dan login pengguna.
- Autentikasi menggunakan JSON Web Token (JWT).
- Access Token dan Refresh Token.
- Password hashing menggunakan bcrypt.
- Pembagian hak akses berdasarkan role User dan Admin.
- Logout dan pengelolaan sesi autentikasi.

### 👤 User Features
- Melihat dashboard pengguna.
- Melihat daftar gedung dan ruangan.
- Melihat detail ruangan dan fasilitas.
- Melihat informasi jadwal penggunaan ruangan.
- Mengajukan peminjaman ruangan.
- Mengubah pengajuan peminjaman sesuai ketentuan.
- Mengajukan pembatalan peminjaman.
- Melihat riwayat peminjaman.
- Melihat notifikasi.
- Mengelola profil pengguna.

### 🛠️ Admin Features
- Melihat dashboard Admin.
- Mengelola data gedung.
- Mengelola data ruangan.
- Mengelola data fasilitas.
- Mengelola relasi fasilitas dan ruangan.
- Mengelola jadwal penggunaan ruangan.
- Melihat seluruh pengajuan peminjaman.
- Menyetujui atau menolak pengajuan peminjaman.
- Memproses permintaan pembatalan peminjaman.
- Mengelola profil Admin.

### 📚 Web Service Features
- REST API dengan response JSON.
- Pengelolaan data menggunakan Sequelize ORM.
- Validasi input dan penanganan error.
- Middleware autentikasi dan otorisasi.
- Dokumentasi API menggunakan Swagger / OpenAPI.
- Integrasi frontend dengan backend menggunakan Axios.
- Database PostgreSQL menggunakan Supabase.
- Deployment aplikasi melalui Vercel.

---

## 🛠️ Technologies

| Technology | Description |
|---|---|
| 🟢 Node.js | JavaScript Runtime |
| 🚀 Express.js | Backend Framework |
| 🐘 PostgreSQL | Relational Database |
| 🔗 Sequelize | Object Relational Mapping (ORM) |
| ☁️ Supabase | Cloud Database Platform |
| 🔑 JSON Web Token | Authentication |
| 🔒 Bcrypt | Password Hashing |
| ⚙️ Dotenv | Environment Configuration |
| 📦 Express Validator | Input Validation |
| 📚 Swagger / OpenAPI | API Documentation |
| ⚛️ React.js | Frontend Library |
| ⚡ Vite | Frontend Development Tool |
| 🎨 Tailwind CSS | UI Styling |
| 🔄 Axios | HTTP Client |
| 🧭 React Router DOM | Frontend Routing |
| 🎯 Lucide React | Icon Library |
| ▲ Vercel | Application Deployment |
| 🐙 GitHub | Version Control |

---

## 🌐 Project Links

| Component | Link |
|---|---|
| Website RuangKu | https://0246-ruang-ku-pws.vercel.app/ |
| Swagger API Documentation | https://0246-ruang-ku-pws.vercel.app/api-docs/ |
| API Health Check | https://0246-ruang-ku-pws.vercel.app/api/health |
| GitHub Repository | https://github.com/bebyayu246/0246_RuangKu_PWS |

---

## 📂 Project Structure

```text
0246_RuangKu_PWS/
│
├── api/
│   └── index.js
│
├── config/
│   ├── database.js
│   └── swagger.js
│
├── controllers/
│
├── middleware/
│   └── authMiddleware.js
│
├── models/
│
├── routes/
│
├── scripts/
│
├── services/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   └── ui/
│   │
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── common/
│   │   └── user/
│   │
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── app.js
├── createTables.js
├── index.html
├── package.json
├── package-lock.json
├── server.js
├── vercel.json
└── vite.config.mjs
```

---

## 🚀 Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/bebyayu246/0246_RuangKu_PWS.git
```

### 2. Masuk ke Folder Project

```bash
cd 0246_RuangKu_PWS
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Konfigurasi Environment

Buat file `.env` pada folder utama proyek.

Contoh konfigurasi environment:

```env
PORT=3000

DATABASE_URL=your_supabase_postgresql_connection_string

JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_jwt_refresh_secret
```

Sesuaikan konfigurasi dengan database dan kebutuhan backend.

**Catatan keamanan:** Jangan mengunggah file `.env`, password database, JWT Secret, atau kredensial pribadi ke repository GitHub.

### 5. Menjalankan Backend

```bash
npm run dev
```

Backend berjalan secara lokal pada port 3000 jika konfigurasi PORT menggunakan nilai tersebut.

### 6. Menjalankan Frontend

Buka terminal baru, kemudian jalankan:

```bash
npm run dev:client
```

Vite akan menampilkan alamat lokal frontend pada terminal.

### 7. Menjalankan Backend dan Frontend Bersamaan

```bash
npm run dev:all
```

### 8. Build Frontend

```bash
npm run build
```

### 9. Mengakses Dokumentasi API

Setelah backend berjalan, buka:

```text
http://localhost:3000/api-docs
```

Dokumentasi API dapat digunakan untuk melihat endpoint, request, response, serta melakukan pengujian melalui Swagger UI.

---

## 📊 Development Progress

Berikut merupakan catatan perkembangan pengembangan proyek RuangKu PWS berdasarkan aktivitas pengerjaan dan riwayat Git Commit.

### 🗓️ Progres 28 Desember 2026 — Persiapan Proyek dan Konfigurasi GitHub

- Menentukan RuangKu sebagai proyek Pengembangan Web Service (PWS).
- Menyiapkan backend RuangKu dari proyek PAM sebagai dasar pengembangan PWS.
- Memeriksa struktur folder awal backend menggunakan Visual Studio Code.
- Memeriksa file konfigurasi utama backend seperti `app.js`, `server.js`, dan `database.js`.
- Memeriksa konfigurasi dependensi backend.
- Menginisialisasi Git pada folder proyek.
- Mengatur branch utama Git menjadi `main`.
- Membuat repository GitHub `0246_RuangKu_PWS`.
- Menghubungkan repository lokal dengan repository GitHub.
- Mengatur `.gitignore` agar file environment dan folder dependensi tidak ikut diunggah.
- Menyusun pengunggahan file proyek secara bertahap melalui Git Commit.
- Mengidentifikasi kebutuhan migrasi database dari MySQL ke PostgreSQL.
- Menyiapkan pengembangan frontend RuangKu.
- Menyusun dokumentasi awal proyek pada README.

### 🗓️ Progres 29 Desember 2026 — Pengembangan Frontend, Integrasi API, Supabase, dan Deployment

- Mengembangkan frontend RuangKu menggunakan React.js, Vite, Tailwind CSS, Axios, React Router DOM, dan Lucide React.
- Menggabungkan frontend dan backend dalam satu repository proyek.
- Menerapkan tema desain merah RuangKu dengan komponen UI yang dapat digunakan kembali.
- Membuat halaman Login dan Register.
- Membuat Dashboard User dan Dashboard Admin.
- Membuat halaman informasi gedung, ruangan, detail ruangan, pengajuan peminjaman, riwayat peminjaman, notifikasi, dan profil.
- Membuat halaman pengelolaan gedung, ruangan, fasilitas, jadwal, dan peminjaman untuk Admin.
- Mengintegrasikan frontend dengan REST API backend menggunakan Axios.
- Menerapkan autentikasi JWT Access Token dan Refresh Token.
- Menerapkan pembatasan akses berdasarkan role User dan Admin.
- Menyesuaikan konfigurasi database Sequelize untuk PostgreSQL menggunakan Supabase.
- Menggunakan PostgreSQL cloud sebagai database aplikasi.
- Menambahkan dokumentasi REST API menggunakan Swagger / OpenAPI.
- Menyediakan dokumentasi API melalui endpoint `/api-docs`.
- Menambahkan konfigurasi deployment Vercel.
- Melakukan pengujian koneksi database dan endpoint API yang tersedia.
- Memeriksa akses website, dokumentasi Swagger, dan API Health Check secara online.
- Menyiapkan akun User dan Admin untuk pengujian aplikasi.

---

## 📌 Project Information

**Project Name:** RuangKu

**Course:** Pengembangan Web Service (PWS)

**Institution:** Universitas Muhammadiyah Yogyakarta (UMY)

**Faculty:** Fakultas Pertanian dan Teknik (Fapertek)

**Year:** 2026

**Repository:** 0246_RuangKu_PWS

---

Developed as a Final Project for Pengembangan Web Service (PWS). 🏢🌷
