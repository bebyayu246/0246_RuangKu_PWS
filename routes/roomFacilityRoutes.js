const express = require("express");
const router = express.Router();

const {
    getRoomFacilities,
    addFacilityToRoom,
    removeFacilityFromRoom,
    updateRoomFacilities
} = require("../controllers/roomFacilityController");

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

// GET fasilitas berdasarkan ruangan
// User dan Admin dapat melihat fasilitas ruangan
router.get(
    "/:roomId",
    getRoomFacilities
);

// POST menambahkan satu fasilitas ke ruangan
// Hanya Admin
router.post(
    "/:roomId",
    verifyToken,
    authorizeRole("admin"),
    addFacilityToRoom
);

// PUT memperbarui seluruh fasilitas ruangan
// Hanya Admin
router.put(
    "/:roomId",
    verifyToken,
    authorizeRole("admin"),
    updateRoomFacilities
);

// DELETE menghapus satu fasilitas dari ruangan
// Hanya Admin
router.delete(
    "/:roomId/:facilityId",
    verifyToken,
    authorizeRole("admin"),
    removeFacilityFromRoom
);

module.exports = router;