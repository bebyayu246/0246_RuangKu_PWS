const express = require("express");
const router = express.Router();

const {
    getAllFacilities,
    getFacilityById,
    createFacility,
    updateFacility,
    deleteFacility
} = require("../controllers/facilityController");

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

// GET semua fasilitas
router.get("/", getAllFacilities);

// GET detail fasilitas
router.get("/:id", getFacilityById);

// POST menambahkan fasilitas (Admin)
router.post("/", verifyToken, authorizeRole("admin"), createFacility);

// PUT mengubah fasilitas (Admin)
router.put("/:id", verifyToken, authorizeRole("admin"), updateFacility);

// DELETE menghapus fasilitas (Admin)
router.delete("/:id", verifyToken, authorizeRole("admin"), deleteFacility);

module.exports = router;
