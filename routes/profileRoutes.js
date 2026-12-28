const express = require("express");
const router = express.Router();

const {
    getProfile,
    updateProfile,
    changePassword
} = require("../controllers/profileController");

const {
    verifyToken
} = require("../middleware/authMiddleware");

// Melihat profil sendiri
router.get(
    "/",
    verifyToken,
    getProfile
);

// Mengubah profil sendiri
router.put(
    "/",
    verifyToken,
    updateProfile
);

// Mengubah password sendiri
router.put(
    "/password",
    verifyToken,
    changePassword
);

module.exports = router;