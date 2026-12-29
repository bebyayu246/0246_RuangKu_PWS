const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "RuangKu REST API",
    version: "1.0.0",
    description:
      "Dokumentasi REST API sistem peminjaman ruangan Fakultas Pertanian dan Teknik (Fapertek), Universitas Muhammadiyah Yogyakarta."
  },
  servers: [
    {
      url: "/",
      description: "Server Aktif (Lokal / Vercel)"
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Masukkan JWT Access Token dari endpoint /api/auth/login"
      }
    },
    schemas: {
      ApiResponse: {
        type: "object",
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "object", nullable: true }
        }
      },
      RegisterRequest: {
        type: "object",
        required: ["nama", "email", "password"],
        properties: {
          nama: { type: "string", example: "Andi Pratama" },
          email: { type: "string", format: "email", example: "andi@umy.ac.id" },
          password: { type: "string", minLength: 8, example: "password123" }
        }
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email", example: "andi@umy.ac.id" },
          password: { type: "string", example: "password123" }
        }
      },
      RefreshTokenRequest: {
        type: "object",
        required: ["refreshToken"],
        properties: {
          refreshToken: { type: "string" }
        }
      },
      BuildingRequest: {
        type: "object",
        required: ["nama_gedung", "deskripsi", "lokasi"],
        properties: {
          nama_gedung: { type: "string", example: "Gedung F2" },
          lokasi: { type: "string", example: "Kampus Terpadu UMY" },
          deskripsi: { type: "string", example: "Gedung perkuliahan Fapertek" }
        }
      },
      RoomRequest: {
        type: "object",
        required: ["building_id", "nama_ruangan", "kapasitas"],
        properties: {
          building_id: { type: "integer", example: 1 },
          nama_ruangan: { type: "string", example: "F2.001" },
          kapasitas: { type: "integer", example: 40 },
          deskripsi: { type: "string", example: "Ruang kelas ber-AC" },
          status: {
            type: "string",
            enum: ["tersedia", "tidak_tersedia"],
            example: "tersedia"
          }
        }
      },
      FacilityRequest: {
        type: "object",
        required: ["nama_fasilitas"],
        properties: {
          nama_fasilitas: { type: "string", example: "Proyektor LCD" },
          deskripsi: { type: "string", example: "Proyektor HD dengan HDMI" }
        }
      },
      RoomFacilitiesRequest: {
        type: "object",
        required: ["facility_ids"],
        properties: {
          facility_ids: {
            type: "array",
            items: { type: "integer" },
            example: [1, 2]
          }
        }
      },
      ScheduleRequest: {
        type: "object",
        required: ["room_id", "nama_kegiatan", "tanggal", "jam_mulai", "jam_selesai"],
        properties: {
          room_id: { type: "integer", example: 1 },
          nama_kegiatan: { type: "string", example: "Kuliah PWS" },
          tanggal: { type: "string", format: "date", example: "2026-12-30" },
          jam_mulai: { type: "string", example: "08:00" },
          jam_selesai: { type: "string", example: "10:00" },
          keterangan: { type: "string", example: "Kelas Reguler" }
        }
      },
      BookingRequest: {
        type: "object",
        required: ["room_id", "tanggal_peminjaman", "jam_mulai", "jam_selesai", "tujuan"],
        properties: {
          room_id: { type: "integer", example: 1 },
          tanggal_peminjaman: { type: "string", format: "date", example: "2026-12-30" },
          jam_mulai: { type: "string", example: "13:00" },
          jam_selesai: { type: "string", example: "15:00" },
          tujuan: { type: "string", example: "Rapat Koordinasi Panitia" }
        }
      },
      ReviewBookingRequest: {
        type: "object",
        required: ["status"],
        properties: {
          status: {
            type: "string",
            enum: ["approved", "rejected", "cancelled"],
            example: "approved"
          },
          catatan_admin: {
            type: "string",
            example: "Disetujui sesuai jadwal yang tersedia"
          }
        }
      },
      UpdateProfileRequest: {
        type: "object",
        properties: {
          nama: { type: "string", example: "Andi Pratama" },
          email: { type: "string", format: "email", example: "andi@umy.ac.id" }
        }
      },
      ChangePasswordRequest: {
        type: "object",
        required: ["password_lama", "password_baru"],
        properties: {
          password_lama: { type: "string", example: "password123" },
          password_baru: { type: "string", minLength: 8, example: "passwordbaru123" }
        }
      }
    }
  },
  tags: [
    { name: "Health", description: "Status server" },
    { name: "Auth", description: "Registrasi, login, refresh token, dan logout" },
    { name: "Buildings", description: "Manajemen data gedung" },
    { name: "Rooms", description: "Manajemen data ruangan" },
    { name: "Facilities", description: "Master data fasilitas" },
    { name: "Room Facilities", description: "Relasi fasilitas pada ruangan" },
    { name: "Schedules", description: "Jadwal rutin ruangan" },
    { name: "Bookings", description: "Pengajuan dan persetujuan peminjaman ruangan" },
    { name: "Notifications", description: "Notifikasi pengguna" },
    { name: "Profile", description: "Profil pengguna & ubah password" }
  ],
  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Cek status server RuangKu",
        responses: {
          200: { description: "Server aktif" }
        }
      }
    },
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Registrasi akun pengguna baru",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/RegisterRequest" } }
          }
        },
        responses: {
          201: { description: "Registrasi berhasil" },
          400: { description: "Validasi input gagal" },
          409: { description: "Email sudah terdaftar" }
        }
      }
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login dan mendapatkan Access Token & Refresh Token",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } }
          }
        },
        responses: {
          200: { description: "Login berhasil" },
          401: { description: "Email atau password salah" }
        }
      }
    },
    "/api/auth/refresh-token": {
      post: {
        tags: ["Auth"],
        summary: "Memperbarui Access Token menggunakan Refresh Token",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/RefreshTokenRequest" } }
          }
        },
        responses: {
          200: { description: "Token berhasil diperbarui" },
          401: { description: "Refresh token tidak valid atau kedaluwarsa" }
        }
      }
    },
    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Logout dan menghapus Refresh Token",
        requestBody: {
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/RefreshTokenRequest" } }
          }
        },
        responses: {
          200: { description: "Logout berhasil" }
        }
      }
    },
    "/api/buildings": {
      get: {
        tags: ["Buildings"],
        summary: "Mengambil semua gedung",
        responses: { 200: { description: "Berhasil mengambil daftar gedung" } }
      },
      post: {
        tags: ["Buildings"],
        summary: "Menambahkan gedung baru (Admin)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/BuildingRequest" } }
          }
        },
        responses: { 201: { description: "Gedung berhasil ditambahkan" } }
      }
    },
    "/api/buildings/{id}": {
      get: {
        tags: ["Buildings"],
        summary: "Mengambil detail gedung berdasarkan ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Detail gedung" }, 404: { description: "Gedung tidak ditemukan" } }
      },
      put: {
        tags: ["Buildings"],
        summary: "Mengubah data gedung (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/BuildingRequest" } }
          }
        },
        responses: { 200: { description: "Data gedung berhasil diperbarui" } }
      },
      delete: {
        tags: ["Buildings"],
        summary: "Menghapus gedung (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Gedung berhasil dihapus" } }
      }
    },
    "/api/rooms": {
      get: {
        tags: ["Rooms"],
        summary: "Mengambil semua ruangan beserta gedung dan fasilitas",
        responses: { 200: { description: "Berhasil mengambil data ruangan" } }
      },
      post: {
        tags: ["Rooms"],
        summary: "Menambahkan ruangan baru (Admin)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/RoomRequest" } }
          }
        },
        responses: { 201: { description: "Ruangan berhasil ditambahkan" } }
      }
    },
    "/api/rooms/building/{buildingId}": {
      get: {
        tags: ["Rooms"],
        summary: "Mengambil ruangan berdasarkan ID gedung",
        parameters: [{ name: "buildingId", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Daftar ruangan pada gedung" } }
      }
    },
    "/api/rooms/{id}": {
      get: {
        tags: ["Rooms"],
        summary: "Mengambil detail ruangan berdasarkan ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Detail ruangan" } }
      },
      put: {
        tags: ["Rooms"],
        summary: "Memperbarui data ruangan (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/RoomRequest" } }
          }
        },
        responses: { 200: { description: "Ruangan berhasil diperbarui" } }
      },
      delete: {
        tags: ["Rooms"],
        summary: "Menghapus ruangan (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Ruangan berhasil dihapus" } }
      }
    },
    "/api/facilities": {
      get: {
        tags: ["Facilities"],
        summary: "Mengambil semua master fasilitas",
        responses: { 200: { description: "Berhasil mengambil data fasilitas" } }
      },
      post: {
        tags: ["Facilities"],
        summary: "Menambahkan fasilitas baru (Admin)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/FacilityRequest" } }
          }
        },
        responses: { 201: { description: "Fasilitas berhasil ditambahkan" } }
      }
    },
    "/api/facilities/{id}": {
      get: {
        tags: ["Facilities"],
        summary: "Mengambil detail fasilitas berdasarkan ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Detail fasilitas" } }
      },
      put: {
        tags: ["Facilities"],
        summary: "Memperbarui fasilitas (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/FacilityRequest" } }
          }
        },
        responses: { 200: { description: "Fasilitas berhasil diperbarui" } }
      },
      delete: {
        tags: ["Facilities"],
        summary: "Menghapus fasilitas (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Fasilitas berhasil dihapus" } }
      }
    },
    "/api/room-facilities/{roomId}": {
      get: {
        tags: ["Room Facilities"],
        summary: "Mengambil fasilitas yang terpasang di suatu ruangan",
        parameters: [{ name: "roomId", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Daftar fasilitas ruangan" } }
      },
      put: {
        tags: ["Room Facilities"],
        summary: "Memperbarui seluruh fasilitas ruangan (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "roomId", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/RoomFacilitiesRequest" } }
          }
        },
        responses: { 200: { description: "Fasilitas ruangan berhasil diperbarui" } }
      }
    },
    "/api/schedules": {
      get: {
        tags: ["Schedules"],
        summary: "Mengambil semua jadwal ruangan",
        responses: { 200: { description: "Berhasil mengambil semua jadwal" } }
      },
      post: {
        tags: ["Schedules"],
        summary: "Menambahkan jadwal ruangan (Admin)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/ScheduleRequest" } }
          }
        },
        responses: {
          201: { description: "Jadwal berhasil ditambahkan" },
          409: { description: "Jadwal bentrok" }
        }
      }
    },
    "/api/schedules/room/{roomId}": {
      get: {
        tags: ["Schedules"],
        summary: "Mengambil jadwal berdasarkan ID ruangan",
        parameters: [{ name: "roomId", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Jadwal ruangan" } }
      }
    },
    "/api/schedules/{id}": {
      put: {
        tags: ["Schedules"],
        summary: "Memperbarui jadwal (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/ScheduleRequest" } }
          }
        },
        responses: { 200: { description: "Jadwal berhasil diperbarui" } }
      },
      delete: {
        tags: ["Schedules"],
        summary: "Menghapus jadwal (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Jadwal berhasil dihapus" } }
      }
    },
    "/api/bookings/my-bookings": {
      get: {
        tags: ["Bookings"],
        summary: "Mengambil riwayat peminjaman milik User yang login",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Berhasil mengambil riwayat peminjaman" } }
      }
    },
    "/api/bookings": {
      get: {
        tags: ["Bookings"],
        summary: "Mengambil seluruh pengajuan peminjaman (Admin)",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Daftar seluruh peminjaman" } }
      },
      post: {
        tags: ["Bookings"],
        summary: "Mengajukan peminjaman ruangan baru (User)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/BookingRequest" } }
          }
        },
        responses: {
          201: { description: "Pengajuan peminjaman berhasil dikirim" },
          409: { description: "Jadwal bentrok" }
        }
      }
    },
    "/api/bookings/{id}": {
      get: {
        tags: ["Bookings"],
        summary: "Mengambil detail peminjaman berdasarkan ID",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Detail peminjaman" } }
      },
      put: {
        tags: ["Bookings"],
        summary: "Mengubah pengajuan peminjaman yang masih pending (User)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/BookingRequest" } }
          }
        },
        responses: { 200: { description: "Pengajuan berhasil diperbarui" } }
      }
    },
    "/api/bookings/{id}/cancel": {
      put: {
        tags: ["Bookings"],
        summary: "Membatalkan pengajuan peminjaman (User)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Pengajuan berhasil dibatalkan" } }
      }
    },
    "/api/bookings/{id}/review": {
      put: {
        tags: ["Bookings"],
        summary: "Menyetujui atau menolak pengajuan peminjaman (Admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/ReviewBookingRequest" } }
          }
        },
        responses: { 200: { description: "Status peminjaman berhasil diproses" } }
      }
    },
    "/api/notifications": {
      get: {
        tags: ["Notifications"],
        summary: "Mengambil notifikasi milik pengguna yang login",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Berhasil mengambil notifikasi" } }
      }
    },
    "/api/notifications/read-all": {
      put: {
        tags: ["Notifications"],
        summary: "Menandai semua notifikasi sudah dibaca",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Semua notifikasi ditandai sudah dibaca" } }
      }
    },
    "/api/notifications/{id}/read": {
      put: {
        tags: ["Notifications"],
        summary: "Menandai satu notifikasi sudah dibaca",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Notifikasi ditandai sudah dibaca" } }
      }
    },
    "/api/profile": {
      get: {
        tags: ["Profile"],
        summary: "Mengambil profil pengguna yang login",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Berhasil mengambil profil" } }
      },
      put: {
        tags: ["Profile"],
        summary: "Memperbarui nama dan email profil",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/UpdateProfileRequest" } }
          }
        },
        responses: { 200: { description: "Profil berhasil diperbarui" } }
      }
    },
    "/api/profile/password": {
      put: {
        tags: ["Profile"],
        summary: "Mengubah password akun",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/ChangePasswordRequest" } }
          }
        },
        responses: { 200: { description: "Password berhasil diubah" } }
      }
    }
  }
};

module.exports = swaggerSpec;
