const db = require("../models");

const Notification = db.Notification;

// Mengambil semua notifikasi milik pengguna yang login
async function getMyNotifications(req, res) {
    try {
        const notifications = await Notification.findAll({
            where: {
                user_id: req.user.id
            },
            order: [["createdAt", "DESC"]]
        });

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil notifikasi",
            data: notifications
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Menandai satu notifikasi sebagai sudah dibaca
async function markNotificationRead(req, res) {
    try {
        const { id } = req.params;

        const notification = await Notification.findOne({
            where: {
                id,
                user_id: req.user.id
            }
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notifikasi tidak ditemukan"
            });
        }

        await notification.update({
            is_read: true
        });

        return res.status(200).json({
            success: true,
            message: "Notifikasi berhasil ditandai sudah dibaca",
            data: notification
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Menandai semua notifikasi sebagai sudah dibaca
async function markAllNotificationsRead(req, res) {
    try {
        await Notification.update(
            { is_read: true },
            {
                where: {
                    user_id: req.user.id,
                    is_read: false
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Semua notifikasi berhasil ditandai sudah dibaca"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

module.exports = {
    getMyNotifications,
    markNotificationRead,
    markAllNotificationsRead
};
