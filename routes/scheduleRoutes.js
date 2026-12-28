const express = require("express");
const router = express.Router();

const {
    getAllSchedules,
    getScheduleById,
    getSchedulesByRoom,
    createSchedule,
    updateSchedule,
    deleteSchedule
} = require("../controllers/scheduleController");

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

// GET semua jadwal
router.get("/", getAllSchedules);

// GET jadwal berdasarkan ruangan
router.get("/room/:roomId", getSchedulesByRoom);

// GET detail jadwal
router.get("/:id", getScheduleById);

// POST menambahkan jadwal (Admin)
router.post("/", verifyToken, authorizeRole("admin"), createSchedule);

// PUT mengubah jadwal (Admin)
router.put("/:id", verifyToken, authorizeRole("admin"), updateSchedule);

// DELETE menghapus jadwal (Admin)
router.delete("/:id", verifyToken, authorizeRole("admin"), deleteSchedule);

module.exports = router;
