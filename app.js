const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const buildingRoutes = require("./routes/buildingRoutes");
const roomRoutes = require("./routes/roomRoutes");
const facilityRoutes = require("./routes/facilityRoutes");
const roomFacilityRoutes = require("./routes/roomFacilityRoutes");
const scheduleRoutes = require("./routes/scheduleRoutes");
const authRoutes = require("./routes/authRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

// Route baru
const profileRoutes = require("./routes/profileRoutes");
const deviceRoutes = require("./routes/deviceRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({
    extended: true
}));

// Authentication
app.use("/api/auth", authRoutes);

// Gedung, Ruangan dan Fasilitas
app.use("/api/buildings", buildingRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/facilities", facilityRoutes);
app.use("/api/room-facilities", roomFacilityRoutes);

// Jadwal
app.use("/api/schedules", scheduleRoutes);

// Peminjaman
app.use("/api/bookings", bookingRoutes);

// Notifikasi
app.use("/api/notifications", notificationRoutes);

// Profil User dan Admin
app.use("/api/profile", profileRoutes);

// Perangkat Firebase
app.use("/api/devices", deviceRoutes);

// Dokumentasi Swagger / OpenAPI
app.get("/api-docs.json", (req, res) => {
    return res.status(200).json(swaggerSpec);
});

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
        customSiteTitle: "RuangKu API Docs",
        customCssUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css",
        customJs: [
            "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.min.js",
            "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.min.js"
        ]
    })
);

// Halaman utama API (fallback jika dist/ belum di-build)
app.get("/api", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "API RuangKu berhasil dijalankan!"
    });
});

// Mengecek status server
app.get("/api/health", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Server RuangKu aktif",
        status: "OK"
    });
});

// Menyajikan hasil build frontend (dist/) jika tersedia untuk mode 1-port
const distPath = path.join(__dirname, "dist");
if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get(/^\/(?!api).*/, (req, res) => {
        return res.sendFile(path.join(distPath, "index.html"));
    });
}

module.exports = app;