// Data dummy sementara untuk preview Tahap 1 & Tahap 2.
// Akan digantikan oleh data dari REST API RuangKu pada Tahap 3.

export const DUMMY_USER = {
  id: 1,
  name: 'Andi Pratama',
  email: 'andi.pratama@umy.ac.id',
  role: 'user',
  faculty: 'Fakultas Pertanian dan Teknik',
};

export const DUMMY_ADMIN = {
  id: 99,
  name: 'Admin Fapertek',
  email: 'admin.fapertek@umy.ac.id',
  role: 'admin',
  faculty: 'Fakultas Pertanian dan Teknik',
};

export const DUMMY_BUILDINGS = [
  {
    id: 1,
    name: 'Gedung Fapertek Utama',
    location: 'Kampus Terpadu UMY, Sisi Selatan',
    description:
      'Gedung pusat administrasi dekanat, ruang sidang, dan ruang rapat utama Fakultas Pertanian dan Teknik.',
    totalRooms: 8,
  },
  {
    id: 2,
    name: 'Gedung Teknik Terpadu',
    location: 'Blok E Kampus Terpadu UMY',
    description:
      'Gedung perkuliahan dan laboratorium komputer, jaringan, serta ruang seminar teknik.',
    totalRooms: 7,
  },
  {
    id: 3,
    name: 'Gedung Pertanian',
    location: 'Blok F Kampus Terpadu UMY',
    description:
      'Gedung laboratorium agroteknologi, ruang diskusi riset, dan ruang kuliah mahasiswa pertanian.',
    totalRooms: 5,
  },
  {
    id: 4,
    name: 'Gedung Siti Walidah Lt. 2',
    location: 'Area Tengah Kampus Terpadu UMY',
    description:
      'Gedung perkuliahan bersama dan laboratorium komputer terpadu lintas program studi.',
    totalRooms: 4,
  },
];

export const DUMMY_FACILITIES = [
  { id: 1, name: 'Proyektor LCD', description: 'Proyektor resolusi HD dengan kabel HDMI/VGA' },
  { id: 2, name: 'AC Ruangan', description: 'Pendingin ruangan terpusat' },
  { id: 3, name: 'WiFi Kampus', description: 'Akses internet kecepatan tinggi UMY-Hotspot' },
  { id: 4, name: 'Smart TV 65 Inch', description: 'Layar interaktif untuk presentasi dan rapat' },
  { id: 5, name: 'Audio & Sound System', description: 'Mikrofon wireless dan speaker ruangan' },
  { id: 6, name: 'PC Praktikum (40 Unit)', description: 'Komputer spesifikasi pengembangan perangkat lunak' },
  { id: 7, name: 'Papan Tulis Kaca', description: 'Whiteboard kaca lengkap dengan spidol' },
];

export const DUMMY_ROOMS = [
  {
    id: 1,
    name: 'Lab Komputer Terpadu 1',
    buildingId: 4,
    building: 'Gedung Siti Walidah Lt. 2',
    capacity: 40,
    status: 'Tersedia',
    description:
      'Laboratorium komputer untuk praktikum pemrograman, pengembangan web service, dan ujian berbasis komputer.',
    facilities: ['Proyektor LCD', 'AC Ruangan', 'PC Praktikum (40 Unit)', 'WiFi Kampus'],
  },
  {
    id: 2,
    name: 'Ruang Sidang Fapertek',
    buildingId: 1,
    building: 'Gedung Fapertek Utama',
    capacity: 25,
    status: 'Tersedia',
    description:
      'Ruang sidang representatif untuk sidang tugas akhir, rapat pimpinan, dan koordinasi kegiatan fakultas.',
    facilities: ['Smart TV 65 Inch', 'AC Ruangan', 'Audio & Sound System', 'WiFi Kampus'],
  },
  {
    id: 3,
    name: 'Aula Mini Teknik',
    buildingId: 2,
    building: 'Gedung Teknik Terpadu',
    capacity: 80,
    status: 'Digunakan',
    description:
      'Aula serbaguna untuk seminar, workshop himpunan mahasiswa, dan kuliah tamu.',
    facilities: ['Proyektor LCD', 'Audio & Sound System', 'AC Ruangan', 'WiFi Kampus'],
  },
  {
    id: 4,
    name: 'Lab Agroteknologi',
    buildingId: 3,
    building: 'Gedung Pertanian',
    capacity: 30,
    status: 'Tersedia',
    description:
      'Laboratorium riset dan praktikum bidang pertanian, pengujian sampel tanah, dan kultur jaringan.',
    facilities: ['AC Ruangan', 'Papan Tulis Kaca', 'WiFi Kampus'],
  },
  {
    id: 5,
    name: 'Ruang Diskusi B204',
    buildingId: 3,
    building: 'Gedung Pertanian',
    capacity: 18,
    status: 'Tersedia',
    description:
      'Ruang diskusi kelompok riset dan bimbingan akademik dengan tata letak meja bundar.',
    facilities: ['Smart TV 65 Inch', 'AC Ruangan', 'Papan Tulis Kaca'],
  },
  {
    id: 6,
    name: 'Lab Komputer Terpadu 2',
    buildingId: 2,
    building: 'Gedung Teknik Terpadu',
    capacity: 36,
    status: 'Perawatan',
    description:
      'Laboratorium komputer untuk jaringan komputer, sistem tertanam, dan simulasi IoT.',
    facilities: ['Proyektor LCD', 'AC Ruangan', 'WiFi Kampus'],
  },
];

export const DUMMY_SCHEDULES = [
  {
    id: 1,
    roomId: 1,
    roomName: 'Lab Komputer Terpadu 1',
    day: 'Senin',
    startTime: '07:30',
    endTime: '10:00',
    activity: 'Kuliah Pengembangan Web Service',
  },
  {
    id: 2,
    roomId: 1,
    roomName: 'Lab Komputer Terpadu 1',
    day: 'Rabu',
    startTime: '13:00',
    endTime: '15:30',
    activity: 'Praktikum Basis Data Lanjut',
  },
  {
    id: 3,
    roomId: 2,
    roomName: 'Ruang Sidang Fapertek',
    day: 'Selasa',
    startTime: '09:00',
    endTime: '11:30',
    activity: 'Rapat Rutin Senat Fakultas',
  },
  {
    id: 4,
    roomId: 3,
    roomName: 'Aula Mini Teknik',
    day: 'Kamis',
    startTime: '08:00',
    endTime: '12:00',
    activity: 'Kuliah Umum & Seminar Prodi',
  },
  {
    id: 5,
    roomId: 4,
    roomName: 'Lab Agroteknologi',
    day: 'Jumat',
    startTime: '08:00',
    endTime: '10:30',
    activity: 'Praktikum Teknologi Benih',
  },
];

export const DUMMY_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Peminjaman Disetujui',
    message:
      'Pengajuan peminjaman Lab Komputer Terpadu 1 untuk tanggal 30 Desember 2026 telah disetujui oleh Admin Fapertek.',
    createdAt: '2 jam yang lalu',
    isRead: false,
    type: 'approved',
  },
  {
    id: 2,
    title: 'Pengajuan Menunggu Persetujuan',
    message:
      'Permohonan peminjaman Ruang Sidang Fapertek pada 3 Januari 2027 sedang ditinjau oleh admin.',
    createdAt: '1 hari yang lalu',
    isRead: false,
    type: 'pending',
  },
  {
    id: 3,
    title: 'Pengajuan Ditolak',
    message:
      'Peminjaman Ruang Diskusi B204 pada 18 Desember 2026 ditolak karena bentrok dengan agenda jurusan.',
    createdAt: '5 hari yang lalu',
    isRead: true,
    type: 'rejected',
  },
];

export const DUMMY_USER_STATS = {
  totalRooms: 24,
  activeBookings: 2,
  pendingBookings: 1,
  totalBookings: 8,
};

export const DUMMY_USER_RECENT_BOOKINGS = [
  {
    id: 101,
    roomId: 1,
    roomName: 'Lab Komputer Terpadu 1',
    buildingName: 'Gedung Siti Walidah Lt. 2',
    date: '2026-12-30',
    startTime: '09:00',
    endTime: '11:30',
    purpose: 'Praktikum Pengembangan Web Service',
    status: 'approved',
  },
  {
    id: 102,
    roomId: 2,
    roomName: 'Ruang Sidang Fapertek',
    buildingName: 'Gedung Fapertek Utama',
    date: '2027-01-03',
    startTime: '13:00',
    endTime: '15:00',
    purpose: 'Rapat Koordinasi Panitia Seminar Nasional',
    status: 'pending',
  },
  {
    id: 103,
    roomId: 3,
    roomName: 'Aula Mini Teknik',
    buildingName: 'Gedung Teknik Terpadu',
    date: '2026-12-22',
    startTime: '08:00',
    endTime: '12:00',
    purpose: 'Workshop IoT & Smart Agriculture',
    status: 'approved',
  },
  {
    id: 104,
    roomId: 5,
    roomName: 'Ruang Diskusi B204',
    buildingName: 'Gedung Pertanian',
    date: '2026-12-18',
    startTime: '15:30',
    endTime: '17:00',
    purpose: 'Bimbingan Kelompok Riset',
    status: 'rejected',
  },
];

export const DUMMY_RECOMMENDED_ROOMS = DUMMY_ROOMS.slice(0, 3);

export const DUMMY_ADMIN_STATS = {
  totalBuildings: DUMMY_BUILDINGS.length,
  totalRooms: DUMMY_ROOMS.length,
  totalFacilities: DUMMY_FACILITIES.length,
  totalBookings: 68,
  pendingBookings: 6,
};

export const DUMMY_ADMIN_RECENT_BOOKINGS = [
  {
    id: 201,
    userName: 'Andi Pratama',
    userEmail: 'andi.pratama@umy.ac.id',
    roomName: 'Ruang Sidang Fapertek',
    buildingName: 'Gedung Fapertek Utama',
    date: '2027-01-03',
    startTime: '13:00',
    endTime: '15:00',
    purpose: 'Rapat Koordinasi Panitia Seminar Nasional',
    status: 'pending',
  },
  {
    id: 202,
    userName: 'Siti Rahmawati',
    userEmail: 'siti.rahma@umy.ac.id',
    roomName: 'Lab Agroteknologi',
    buildingName: 'Gedung Pertanian',
    date: '2027-01-04',
    startTime: '08:00',
    endTime: '10:00',
    purpose: 'Pengujian Sampel Penelitian Skripsi',
    status: 'pending',
  },
  {
    id: 203,
    userName: 'Himpunan Mahasiswa TI',
    userEmail: 'hmti@umy.ac.id',
    roomName: 'Aula Mini Teknik',
    buildingName: 'Gedung Teknik Terpadu',
    date: '2027-01-05',
    startTime: '09:00',
    endTime: '16:00',
    purpose: 'Pelatihan UI/UX Design Mahasiswa Baru',
    status: 'approved',
  },
  {
    id: 204,
    userName: 'Dr. Budi Santoso',
    userEmail: 'budi.santoso@umy.ac.id',
    roomName: 'Ruang Sidang Fapertek',
    buildingName: 'Gedung Fapertek Utama',
    date: '2026-12-29',
    startTime: '10:00',
    endTime: '12:00',
    purpose: 'Evaluasi Kurikulum Semester Genap',
    status: 'approved',
  },
  {
    id: 205,
    userName: 'UKM Robotika UMY',
    userEmail: 'robotika@umy.ac.id',
    roomName: 'Lab Komputer Terpadu 2',
    buildingName: 'Gedung Teknik Terpadu',
    date: '2026-12-28',
    startTime: '18:30',
    endTime: '21:00',
    purpose: 'Persiapan Lomba Kontes Robot',
    status: 'cancelled',
  },
];
