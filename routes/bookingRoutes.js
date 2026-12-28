const express = require("express");
const router = express.Router();

const {
    getAllBookings,
    getMyBookings,
    getBookingById,
    createBooking,
    updateBooking,
    cancelBooking,
    reviewBooking
} = require("../controllers/bookingController");

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

// =========================
// RIWAYAT PEMINJAMAN USER
// =========================

router.get(
    "/my-bookings",
    verifyToken,
    authorizeRole("user"),
    getMyBookings
);

// =========================
// SELURUH PEMINJAMAN ADMIN
// =========================

router.get(
    "/",
    verifyToken,
    authorizeRole("admin"),
    getAllBookings
);

// =========================
// USER MENGAJUKAN PEMINJAMAN
// =========================

router.post(
    "/",
    verifyToken,
    authorizeRole("user"),
    createBooking
);

// =========================
// USER MENGEDIT PEMINJAMAN
// =========================

router.put(
    "/:id",
    verifyToken,
    authorizeRole("user"),
    updateBooking
);

// =========================
// USER MEMBATALKAN ATAU
// MENGAJUKAN PEMBATALAN
// =========================

router.put(
    "/:id/cancel",
    verifyToken,
    authorizeRole("user"),
    cancelBooking
);

// =========================
// ADMIN MEMPROSES PEMINJAMAN
// DAN PERMINTAAN PEMBATALAN
// =========================

router.put(
    "/:id/review",
    verifyToken,
    authorizeRole("admin"),
    reviewBooking
);

// =========================
// DETAIL PEMINJAMAN
// USER ATAU ADMIN
// =========================

router.get(
    "/:id",
    verifyToken,
    getBookingById
);

module.exports = router;