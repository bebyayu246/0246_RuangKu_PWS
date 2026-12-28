const express = require("express");
const router = express.Router();

const {
    getAllBuildings,
    getBuildingById,
    createBuilding,
    updateBuilding,
    deleteBuilding
} = require("../controllers/buildingController");

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

// GET semua gedung
router.get("/", getAllBuildings);

// GET detail gedung berdasarkan ID
router.get("/:id", getBuildingById);

// POST menambahkan gedung (Admin)
router.post("/", verifyToken, authorizeRole("admin"), createBuilding);

// PUT mengubah gedung (Admin)
router.put("/:id", verifyToken, authorizeRole("admin"), updateBuilding);

// DELETE menghapus gedung (Admin)
router.delete("/:id", verifyToken, authorizeRole("admin"), deleteBuilding);

module.exports = router;
