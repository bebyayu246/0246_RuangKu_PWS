const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const {
    sendPushToUser
} = require("../services/firebaseService");

const Notification = sequelize.define(
    "Notification",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        booking_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },

        judul: {
            type: DataTypes.STRING(150),
            allowNull: false
        },

        pesan: {
            type: DataTypes.TEXT,
            allowNull: false
        },

        tipe: {
            type: DataTypes.STRING(50),
            allowNull: false
        },

        is_read: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        }
    },
    {
        tableName: "notifications",
        timestamps: true,
        underscored: true
    }
);

// Mengirim satu notifikasi melalui Firebase
function dispatchNotification(notification) {
    if (
        !notification.user_id ||
        !notification.judul ||
        !notification.pesan
    ) {
        return;
    }

    sendPushToUser(
        notification.user_id,
        notification.judul,
        notification.pesan,
        {
            notification_id: notification.id,
            booking_id: notification.booking_id,
            tipe: notification.tipe
        }
    ).catch((error) => {
        console.error(
            "Push notification gagal:",
            error.message
        );
    });
}

// Menjadwalkan pengiriman setelah transaksi berhasil
function schedulePush(notifications, options) {
    const send = () => {
        for (const notification of notifications) {
            dispatchNotification(notification);
        }
    };

    if (options.transaction) {
        options.transaction.afterCommit(send);
    } else {
        send();
    }
}

// Ketika satu notifikasi dibuat
Notification.addHook(
    "afterCreate",
    (notification, options) => {
        schedulePush([notification], options);
    }
);

// Ketika beberapa notifikasi dibuat sekaligus
Notification.addHook(
    "afterBulkCreate",
    (notifications, options) => {
        // Hindari pengiriman ganda jika individualHooks aktif
        if (options.individualHooks) {
            return;
        }

        schedulePush(notifications, options);
    }
);

module.exports = Notification;