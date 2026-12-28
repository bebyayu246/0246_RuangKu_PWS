const db = require("../models");
const bcrypt = require("bcrypt");
const { Op } = require("sequelize");

const User = db.User;

// ======================================
// GET PROFIL SENDIRI
// ======================================
async function getProfile(req, res) {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: ["id", "nama", "email", "role"]
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Pengguna tidak ditemukan"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil profil",
            data: user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mengambil profil",
            error: error.message
        });
    }
}

// ======================================
// UPDATE PROFIL SENDIRI
// ======================================
async function updateProfile(req, res) {
    try {
        const { nama, email } = req.body;

        if (nama === undefined && email === undefined) {
            return res.status(400).json({
                success: false,
                message: "Nama atau email harus diisi"
            });
        }

        const user = await User.findByPk(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Pengguna tidak ditemukan"
            });
        }

        if (nama !== undefined) {
            if (
                typeof nama !== "string" ||
                nama.trim().length === 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Nama tidak boleh kosong"
                });
            }

            if (nama.trim().length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Nama maksimal 100 karakter"
                });
            }

            user.nama = nama.trim();
        }

        if (email !== undefined) {
            if (
                typeof email !== "string" ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                    email.trim()
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Format email tidak valid"
                });
            }

            const emailBaru = email.trim().toLowerCase();

            const existingUser = await User.findOne({
                where: {
                    email: emailBaru,
                    id: {
                        [Op.ne]: req.user.id
                    }
                }
            });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "Email sudah digunakan"
                });
            }

            user.email = emailBaru;
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profil berhasil diperbarui",
            data: {
                id: user.id,
                nama: user.nama,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        if (
            error.name === "SequelizeUniqueConstraintError"
        ) {
            return res.status(409).json({
                success: false,
                message: "Email sudah digunakan"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Gagal memperbarui profil",
            error: error.message
        });
    }
}

// ======================================
// UBAH PASSWORD SENDIRI
// ======================================
async function changePassword(req, res) {
    try {
        const { password_lama, password_baru } = req.body;

        if (
            typeof password_lama !== "string" ||
            typeof password_baru !== "string" ||
            !password_lama ||
            !password_baru
        ) {
            return res.status(400).json({
                success: false,
                message: "Password lama dan baru wajib diisi"
            });
        }

        if (password_baru.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password baru minimal 8 karakter"
            });
        }

        const user = await User.findByPk(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Pengguna tidak ditemukan"
            });
        }

        const passwordValid = await bcrypt.compare(
            password_lama,
            user.password_hash
        );

        if (!passwordValid) {
            return res.status(400).json({
                success: false,
                message: "Password lama salah"
            });
        }

        const passwordSama = await bcrypt.compare(
            password_baru,
            user.password_hash
        );

        if (passwordSama) {
            return res.status(400).json({
                success: false,
                message: "Password baru harus berbeda"
            });
        }

        user.password_hash = await bcrypt.hash(
            password_baru,
            10
        );

        // Hapus refresh token agar login kembali
        user.refresh_token = null;
        user.refresh_token_expires_at = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password berhasil diubah. Silakan login kembali."
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mengubah password",
            error: error.message
        });
    }
}

module.exports = {
    getProfile,
    updateProfile,
    changePassword
};