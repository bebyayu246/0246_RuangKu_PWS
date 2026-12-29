const {
    initializeApp,
    getApps,
    applicationDefault
} = require("firebase-admin/app");

const {
    getMessaging
} = require("firebase-admin/messaging");

const UserDevice = require("../models/UserDevice");

let firebaseApp = null;

// Mengaktifkan Firebase jika konfigurasi tersedia
function getFirebaseApp() {
    if (firebaseApp) {
        return firebaseApp;
    }

    if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        return null;
    }

    firebaseApp = getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            credential: applicationDefault()
        });

    return firebaseApp;
}

// Mengirim notifikasi ke semua perangkat satu pengguna
async function sendPushToUser(
    userId,
    judul,
    pesan,
    extraData = {}
) {
    try {
        const app = getFirebaseApp();

        // Backend tetap berjalan meskipun Firebase belum aktif
        if (!app) {
            return {
                success: false,
                skipped: true,
                message: "Firebase belum dikonfigurasi"
            };
        }

        const devices = await UserDevice.findAll({
            where: {
                user_id: userId
            }
        });

        if (devices.length === 0) {
            return {
                success: true,
                sent: 0,
                message: "Belum ada perangkat terdaftar"
            };
        }

        const messaging = getMessaging(app);

        let totalSuccess = 0;
        let totalFailed = 0;

        // Firebase multicast maksimal 500 token per pengiriman
        for (
            let index = 0;
            index < devices.length;
            index += 500
        ) {
            const batch = devices.slice(
                index,
                index + 500
            );

            const result =
                await messaging.sendEachForMulticast({
                    tokens: batch.map(
                        (device) => device.token
                    ),

                    notification: {
                        title: String(judul),
                        body: String(pesan)
                    },

                    data: Object.fromEntries(
                        Object.entries(extraData)
                            .filter(
                                ([, value]) =>
                                    value !== undefined &&
                                    value !== null
                            )
                            .map(
                                ([key, value]) => [
                                    key,
                                    String(value)
                                ]
                            )
                    )
                });

            totalSuccess += result.successCount;
            totalFailed += result.failureCount;

            const invalidDeviceIds = [];

            result.responses.forEach(
                (response, index) => {
                    if (response.success) {
                        return;
                    }

                    const errorCode =
                        response.error?.code;

                    // Hapus token yang memang sudah tidak valid
                    if (
                        errorCode ===
                            "messaging/registration-token-not-registered" ||
                        errorCode ===
                            "messaging/invalid-registration-token"
                    ) {
                        invalidDeviceIds.push(
                            batch[index].id
                        );
                    }
                }
            );

            if (invalidDeviceIds.length > 0) {
                await UserDevice.destroy({
                    where: {
                        id: invalidDeviceIds
                    }
                });
            }
        }

        return {
            success: true,
            sent: totalSuccess,
            failed: totalFailed
        };
    } catch (error) {
        console.error(
            "Gagal mengirim Firebase notification:",
            error.message
        );

        return {
            success: false,
            message: error.message
        };
    }
}

module.exports = {
    sendPushToUser
};