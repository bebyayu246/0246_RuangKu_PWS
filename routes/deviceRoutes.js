const express = require("express");
const crypto = require("crypto");

const router = express.Router();

const UserDevice = require("../models/UserDevice");

const {
    verifyToken
} = require("../middleware/authMiddleware");

// Mengubah token menjadi hash untuk pencarian
function hashToken(token) {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
}

// Mendaftarkan token perangkat
// User dan Admin yang sudah login
router.post("/", verifyToken, async (req, res) => {
    try {
        const {
            token,
            platform = "android"
        } = req.body;

        if (
            typeof token !== "string" ||
            !token.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Token perangkat wajib diisi"
            });
        }

        if (
            typeof platform !== "string" ||
            !["android", "ios", "web"].includes(platform)
        ) {
            return res.status(400).json({
                success: false,
                message: "Platform perangkat tidak valid"
            });
        }

        const cleanToken = token.trim();
        const tokenHash = hashToken(cleanToken);

        // Jika token perangkat sudah terdaftar,
        // hubungkan kembali dengan akun yang login
        await UserDevice.upsert({
            user_id: req.user.id,
            token: cleanToken,
            token_hash: tokenHash,
            platform
        });

        return res.status(200).json({
            success: true,
            message: "Token perangkat berhasil didaftarkan"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mendaftarkan perangkat",
            error: error.message
        });
    }
});

// Menghapus token perangkat saat logout
router.delete("/", verifyToken, async (req, res) => {
    try {
        const { token } = req.body;

        if (
            typeof token !== "string" ||
            !token.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Token perangkat wajib diisi"
            });
        }

        await UserDevice.destroy({
            where: {
                user_id: req.user.id,
                token_hash: hashToken(token.trim())
            }
        });

        return res.status(200).json({
            success: true,
            message: "Token perangkat berhasil dihapus"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal menghapus perangkat",
            error: error.message
        });
    }
});

module.exports = router;