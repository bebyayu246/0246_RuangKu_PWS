const express = require("express");
const router = express.Router();

const {
    getMyNotifications,
    markNotificationRead,
    markAllNotificationsRead
} = require("../controllers/notificationController");

const { verifyToken } = require("../middleware/authMiddleware");

// Melihat notifikasi milik pengguna
router.get("/", verifyToken, getMyNotifications);

// Menandai semua notifikasi sudah dibaca
router.put("/read-all", verifyToken, markAllNotificationsRead);

// Menandai satu notifikasi sudah dibaca
router.put("/:id/read", verifyToken, markNotificationRead);

module.exports = router;
