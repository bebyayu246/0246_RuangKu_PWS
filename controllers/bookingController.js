const db = require("../models");
const sequelize = require("../config/database");
const { Op } = require("sequelize");

const Booking = db.Booking;
const Room = db.Room;
const Schedule = db.Schedule;
const Notification = db.Notification;
const User = db.User;
const Building = db.Building;

// =========================
// KONSTANTA STATUS
// =========================

const ACTIVE_STATUSES = [
    "approved",
    "cancellation_requested"
];

// =========================
// HELPER ERROR
// =========================

function createError(status, message) {
    const error = new Error(message);
    error.statusCode = status;
    return error;
}

function sendError(res, error, fallback) {
    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode
            ? error.message
            : fallback,
        ...(error.statusCode
            ? {}
            : { error: error.message })
    });
}

// =========================
// VALIDASI ID
// =========================

function isValidId(id) {
    return (
        (typeof id === "number" ||
            typeof id === "string") &&
        /^\d+$/.test(String(id)) &&
        Number.isSafeInteger(Number(id)) &&
        Number(id) > 0
    );
}

// =========================
// VALIDASI TANGGAL
// =========================

function isValidDate(date) {
    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return false;
    }

    const parsed = new Date(
        `${date}T00:00:00.000Z`
    );

    return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date
    );
}

// =========================
// VALIDASI JAM
// =========================

function isValidTime(time) {
    return (
        typeof time === "string" &&
        /^([01]\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/.test(time)
    );
}

function normalizeTime(time) {
    return time.length === 5
        ? `${time}:00`
        : time;
}

// =========================
// VALIDASI DATA PEMINJAMAN
// =========================

function validateBookingData(data) {
    if (!isValidId(data.room_id)) {
        throw createError(
            400,
            "ID ruangan tidak valid"
        );
    }

    if (!isValidDate(data.tanggal_peminjaman)) {
        throw createError(
            400,
            "Tanggal peminjaman tidak valid"
        );
    }

    if (
        !isValidTime(data.jam_mulai) ||
        !isValidTime(data.jam_selesai)
    ) {
        throw createError(
            400,
            "Format jam harus HH:mm atau HH:mm:ss"
        );
    }

    const jamMulai =
        normalizeTime(data.jam_mulai);

    const jamSelesai =
        normalizeTime(data.jam_selesai);

    if (jamMulai >= jamSelesai) {
        throw createError(
            400,
            "Jam selesai harus lebih besar dari jam mulai"
        );
    }

    if (
        typeof data.tujuan !== "string" ||
        !data.tujuan.trim()
    ) {
        throw createError(
            400,
            "Tujuan peminjaman wajib diisi"
        );
    }

    return {
        room_id: Number(data.room_id),
        tanggal_peminjaman:
            data.tanggal_peminjaman,
        jam_mulai: jamMulai,
        jam_selesai: jamSelesai,
        tujuan: data.tujuan.trim()
    };
}

// =========================
// RELASI PEMINJAMAN
// =========================

function getBookingIncludes() {
    return [
        {
            model: User,
            as: "user",
            attributes: ["id", "nama", "email"]
        },
        {
            model: Room,
            as: "room",
            include: [
                {
                    model: Building,
                    as: "building"
                }
            ]
        },
        {
            model: User,
            as: "reviewer",
            attributes: ["id", "nama"]
        }
    ];
}

// =========================
// KUNCI RUANGAN
// =========================

async function lockRoom(roomId, transaction) {
    const room = await Room.findByPk(
        roomId,
        {
            transaction,
            lock: transaction.LOCK.UPDATE
        }
    );

    if (!room) {
        throw createError(
            404,
            "Ruangan tidak ditemukan"
        );
    }

    return room;
}

// =========================
// KUNCI PEMINJAMAN
// =========================

async function lockBooking(id, transaction) {
    const booking = await Booking.findByPk(
        id,
        {
            transaction,
            lock: transaction.LOCK.UPDATE
        }
    );

    if (!booking) {
        throw createError(
            404,
            "Data peminjaman tidak ditemukan"
        );
    }

    return booking;
}

// =========================
// AMBIL PEMINJAMAN SEBELUM
// TRANSAKSI UNTUK MENGETAHUI
// RUANGAN YANG HARUS DIKUNCI
// =========================

async function getBookingReference(id) {
    if (!isValidId(id)) {
        throw createError(
            400,
            "ID peminjaman tidak valid"
        );
    }

    const booking = await Booking.findByPk(id);

    if (!booking) {
        throw createError(
            404,
            "Data peminjaman tidak ditemukan"
        );
    }

    return booking;
}

// =========================
// CEK KONFLIK PEMINJAMAN
// =========================

async function checkBookingConflict(
    data,
    transaction,
    excludeId = null
) {
    const scheduleConflict =
        await Schedule.findOne({
            where: {
                room_id: data.room_id,

                tanggal:
                    data.tanggal_peminjaman,

                jam_mulai: {
                    [Op.lt]: data.jam_selesai
                },

                jam_selesai: {
                    [Op.gt]: data.jam_mulai
                }
            },

            transaction,

            lock: transaction.LOCK.UPDATE
        });

    if (scheduleConflict) {
        throw createError(
            409,
            "Waktu peminjaman bertabrakan dengan jadwal kegiatan ruangan"
        );
    }

    const where = {
        room_id: data.room_id,

        tanggal_peminjaman:
            data.tanggal_peminjaman,

        status: {
            [Op.in]: ACTIVE_STATUSES
        },

        jam_mulai: {
            [Op.lt]: data.jam_selesai
        },

        jam_selesai: {
            [Op.gt]: data.jam_mulai
        }
    };

    // Abaikan peminjaman yang sedang
    // diedit atau disetujui
    if (excludeId !== null) {
        where.id = {
            [Op.ne]: excludeId
        };
    }

    const bookingConflict =
        await Booking.findOne({
            where,
            transaction,
            lock: transaction.LOCK.UPDATE
        });

    if (bookingConflict) {
        throw createError(
            409,
            "Ruangan sudah memiliki peminjaman yang disetujui pada waktu tersebut"
        );
    }
}

// =========================
// CEK STATUS RUANGAN
// =========================

function validateRoomAvailability(room) {
    if (room.status !== "tersedia") {
        throw createError(
            400,
            "Ruangan sedang tidak tersedia"
        );
    }
}

// =========================
// NOTIFIKASI USER
// =========================

async function notifyUser(
    booking,
    judul,
    pesan,
    transaction
) {
    await Notification.create(
        {
            user_id: booking.user_id,
            booking_id: booking.id,
            judul,
            pesan,
            tipe: "booking",
            is_read: false
        },
        { transaction }
    );
}

// =========================
// NOTIFIKASI ADMIN
// =========================

async function notifyAdmins(
    booking,
    judul,
    pesan,
    transaction
) {
    const admins = await User.findAll({
        where: {
            role: "admin"
        },

        attributes: ["id"],

        transaction
    });

    if (admins.length === 0) {
        return;
    }

    const notifications = admins.map(
        (admin) => ({
            user_id: admin.id,
            booking_id: booking.id,
            judul,
            pesan,
            tipe: "booking",
            is_read: false
        })
    );

    await Notification.bulkCreate(
        notifications,
        { transaction }
    );
}

// =========================
// 1. GET SEMUA PEMINJAMAN
// KHUSUS ADMIN
// =========================

async function getAllBookings(req, res) {
    try {
        const bookings =
            await Booking.findAll({
                include: getBookingIncludes(),

                order: [
                    ["createdAt", "DESC"]
                ]
            });

        return res.status(200).json({
            success: true,
            message:
                "Berhasil mengambil semua data peminjaman",
            data: bookings
        });

    } catch (error) {
        return sendError(
            res,
            error,
            "Gagal mengambil data peminjaman"
        );
    }
}

// =========================
// 2. GET PEMINJAMAN SAYA
// KHUSUS USER
// =========================

async function getMyBookings(req, res) {
    try {
        const bookings =
            await Booking.findAll({
                where: {
                    user_id: req.user.id
                },

                include: getBookingIncludes(),

                order: [
                    ["createdAt", "DESC"]
                ]
            });

        return res.status(200).json({
            success: true,
            message:
                "Berhasil mengambil riwayat peminjaman",
            data: bookings
        });

    } catch (error) {
        return sendError(
            res,
            error,
            "Gagal mengambil riwayat peminjaman"
        );
    }
}

// =========================
// 3. GET DETAIL PEMINJAMAN
// USER DAN ADMIN
// =========================

async function getBookingById(req, res) {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            throw createError(
                400,
                "ID peminjaman tidak valid"
            );
        }

        const booking =
            await Booking.findByPk(
                id,
                {
                    include:
                        getBookingIncludes()
                }
            );

        if (!booking) {
            throw createError(
                404,
                "Data peminjaman tidak ditemukan"
            );
        }

        if (
            req.user.role !== "admin" &&
            Number(booking.user_id) !==
                Number(req.user.id)
        ) {
            throw createError(
                403,
                "Kamu tidak memiliki akses ke peminjaman ini"
            );
        }

        return res.status(200).json({
            success: true,
            message:
                "Berhasil mengambil detail peminjaman",
            data: booking
        });

    } catch (error) {
        return sendError(
            res,
            error,
            "Gagal mengambil detail peminjaman"
        );
    }
}

// =========================
// 4. POST AJUKAN PEMINJAMAN
// KHUSUS USER
// =========================

async function createBooking(req, res) {
    try {
        const {
            room_id,
            tanggal_peminjaman,
            jam_mulai,
            jam_selesai,
            tujuan
        } = req.body || {};

        const data = validateBookingData({
            room_id,
            tanggal_peminjaman,
            jam_mulai,
            jam_selesai,
            tujuan
        });

        const booking =
            await sequelize.transaction(
                async (transaction) => {

                    const room = await lockRoom(
                        data.room_id,
                        transaction
                    );

                    validateRoomAvailability(room);

                    await checkBookingConflict(
                        data,
                        transaction
                    );

                    const newBooking =
                        await Booking.create(
                            {
                                ...data,
                                user_id: req.user.id,
                                status: "pending"
                            },
                            { transaction }
                        );

                    await notifyAdmins(
                        newBooking,
                        "Pengajuan Peminjaman Baru",
                        `Terdapat pengajuan peminjaman baru untuk ruangan ${room.nama_ruangan}.`,
                        transaction
                    );

                    return newBooking;
                }
            );

        return res.status(201).json({
            success: true,
            message:
                "Pengajuan peminjaman berhasil dikirim dan menunggu persetujuan Admin",
            data: booking
        });

    } catch (error) {
        return sendError(
            res,
            error,
            "Gagal mengajukan peminjaman"
        );
    }
}

// =========================
// 5. PUT EDIT PEMINJAMAN
// KHUSUS USER
// STATUS PENDING
// =========================

async function updateBooking(req, res) {
    try {
        const { id } = req.params;
        const body = req.body || {};

        const reference =
            await getBookingReference(id);

        if (
            Number(reference.user_id) !==
            Number(req.user.id)
        ) {
            throw createError(
                403,
                "Kamu tidak memiliki akses ke peminjaman ini"
            );
        }

        if (reference.status !== "pending") {
            throw createError(
                400,
                "Hanya peminjaman berstatus pending yang dapat diedit"
            );
        }

        // Gabungkan data lama dan data baru
        const data = validateBookingData({
            room_id:
                body.room_id ??
                reference.room_id,

            tanggal_peminjaman:
                body.tanggal_peminjaman ??
                reference.tanggal_peminjaman,

            jam_mulai:
                body.jam_mulai ??
                reference.jam_mulai,

            jam_selesai:
                body.jam_selesai ??
                reference.jam_selesai,

            tujuan:
                body.tujuan ??
                reference.tujuan
        });

        const booking =
            await sequelize.transaction(
                async (transaction) => {

                    // Urutkan penguncian ruangan
                    // berdasarkan ID
                    const roomIds = [
                        ...new Set([
                            Number(reference.room_id),
                            data.room_id
                        ])
                    ].sort((a, b) => a - b);

                    let newRoom = null;

                    for (const roomId of roomIds) {
                        const room =
                            await lockRoom(
                                roomId,
                                transaction
                            );

                        if (
                            roomId === data.room_id
                        ) {
                            newRoom = room;
                        }
                    }

                    const currentBooking =
                        await lockBooking(
                            id,
                            transaction
                        );

                    // Cegah perubahan data lama
                    // yang tidak terdeteksi
                    if (
                        Number(currentBooking.room_id) !==
                        Number(reference.room_id)
                    ) {
                        throw createError(
                            409,
                            "Data peminjaman berubah. Silakan coba kembali"
                        );
                    }

                    if (
                        Number(currentBooking.user_id) !==
                        Number(req.user.id)
                    ) {
                        throw createError(
                            403,
                            "Kamu tidak memiliki akses ke peminjaman ini"
                        );
                    }

                    if (
                        currentBooking.status !==
                        "pending"
                    ) {
                        throw createError(
                            400,
                            "Peminjaman sudah diproses dan tidak dapat diedit"
                        );
                    }

                    validateRoomAvailability(
                        newRoom
                    );

                    await checkBookingConflict(
                        data,
                        transaction,
                        currentBooking.id
                    );

                    await currentBooking.update(
                        data,
                        { transaction }
                    );

                    await notifyAdmins(
                        currentBooking,
                        "Pengajuan Peminjaman Diperbarui",
                        "User telah memperbarui data pengajuan peminjaman yang masih menunggu persetujuan.",
                        transaction
                    );

                    return currentBooking;
                }
            );

        return res.status(200).json({
            success: true,
            message:
                "Pengajuan peminjaman berhasil diperbarui",
            data: booking
        });

    } catch (error) {
        return sendError(
            res,
            error,
            "Gagal memperbarui peminjaman"
        );
    }
}

// =========================
// 6. PUT PEMBATALAN
// KHUSUS USER
// =========================

async function cancelBooking(req, res) {
    try {
        const { id } = req.params;

        const reference =
            await getBookingReference(id);

        if (
            Number(reference.user_id) !==
            Number(req.user.id)
        ) {
            throw createError(
                403,
                "Kamu tidak memiliki akses ke peminjaman ini"
            );
        }

        const result =
            await sequelize.transaction(
                async (transaction) => {

                    await lockRoom(
                        reference.room_id,
                        transaction
                    );

                    const booking =
                        await lockBooking(
                            id,
                            transaction
                        );

                    if (
                        Number(booking.room_id) !==
                        Number(reference.room_id)
                    ) {
                        throw createError(
                            409,
                            "Data peminjaman berubah. Silakan coba kembali"
                        );
                    }

                    if (
                        Number(booking.user_id) !==
                        Number(req.user.id)
                    ) {
                        throw createError(
                            403,
                            "Kamu tidak memiliki akses ke peminjaman ini"
                        );
                    }

                    let newStatus;
                    let message;

                    // Pending dibatalkan langsung
                    if (
                        booking.status ===
                        "pending"
                    ) {
                        newStatus = "cancelled";

                        message =
                            "Pengajuan peminjaman berhasil dibatalkan";
                    }

                    // Approved harus meminta
                    // persetujuan Admin
                    else if (
                        booking.status ===
                        "approved"
                    ) {
                        newStatus =
                            "cancellation_requested";

                        message =
                            "Permintaan pembatalan berhasil dikirim dan menunggu persetujuan Admin";
                    }

                    else if (
                        booking.status ===
                        "cancellation_requested"
                    ) {
                        throw createError(
                            400,
                            "Permintaan pembatalan sedang menunggu persetujuan Admin"
                        );
                    }

                    else {
                        throw createError(
                            400,
                            "Peminjaman ini tidak dapat dibatalkan"
                        );
                    }

                    await booking.update(
                        {
                            status: newStatus
                        },
                        { transaction }
                    );

                    await notifyAdmins(
                        booking,
                        newStatus === "cancelled"
                            ? "Pengajuan Dibatalkan"
                            : "Permintaan Pembatalan",
                        newStatus === "cancelled"
                            ? "User membatalkan pengajuan peminjaman yang masih pending."
                            : "User mengajukan pembatalan peminjaman yang sudah disetujui.",
                        transaction
                    );

                    return {
                        booking,
                        message
                    };
                }
            );

        return res.status(200).json({
            success: true,
            message: result.message,
            data: result.booking
        });

    } catch (error) {
        return sendError(
            res,
            error,
            "Gagal membatalkan peminjaman"
        );
    }
}

// =========================
// 7. PUT REVIEW PEMINJAMAN
// KHUSUS ADMIN
// =========================

async function reviewBooking(req, res) {
    try {
        const { id } = req.params;

        const {
            status,
            catatan_admin
        } = req.body || {};

        // Admin dapat memilih:
        // approved, rejected, cancelled
        if (
            ![
                "approved",
                "rejected",
                "cancelled"
            ].includes(status)
        ) {
            throw createError(
                400,
                "Status harus approved, rejected, atau cancelled"
            );
        }

        if (
            catatan_admin !== undefined &&
            catatan_admin !== null &&
            typeof catatan_admin !== "string"
        ) {
            throw createError(
                400,
                "Catatan Admin harus berupa teks"
            );
        }

        const catatan =
            catatan_admin?.trim() || null;

        const reference =
            await getBookingReference(id);

        const result =
            await sequelize.transaction(
                async (transaction) => {

                    // Kunci ruangan sebelum
                    // memproses keputusan Admin
                    const room = await lockRoom(
                        reference.room_id,
                        transaction
                    );

                    const booking =
                        await lockBooking(
                            id,
                            transaction
                        );

                    if (
                        Number(booking.room_id) !==
                        Number(reference.room_id)
                    ) {
                        throw createError(
                            409,
                            "Data peminjaman berubah. Silakan coba kembali"
                        );
                    }

                    let judul;
                    let pesan;
                    let message;

                    // =====================
                    // A. REVIEW PENDING
                    // =====================

                    if (
                        booking.status ===
                        "pending"
                    ) {
                        if (
                            ![
                                "approved",
                                "rejected"
                            ].includes(status)
                        ) {
                            throw createError(
                                400,
                                "Pengajuan pending hanya dapat disetujui atau ditolak"
                            );
                        }

                        if (
                            status === "rejected" &&
                            !catatan
                        ) {
                            throw createError(
                                400,
                                "Alasan penolakan wajib diisi"
                            );
                        }

                        if (
                            status === "approved"
                        ) {
                            validateRoomAvailability(
                                room
                            );

                            await checkBookingConflict(
                                {
                                    room_id:
                                        booking.room_id,

                                    tanggal_peminjaman:
                                        booking.tanggal_peminjaman,

                                    jam_mulai:
                                        booking.jam_mulai,

                                    jam_selesai:
                                        booking.jam_selesai
                                },
                                transaction,
                                booking.id
                            );

                            judul =
                                "Peminjaman Disetujui";

                            pesan =
                                "Pengajuan peminjaman ruangan kamu telah disetujui Admin.";

                            message =
                                "Peminjaman berhasil disetujui";
                        } else {
                            judul =
                                "Peminjaman Ditolak";

                            pesan =
                                `Pengajuan peminjaman ruangan kamu ditolak. Alasan: ${catatan}`;

                            message =
                                "Peminjaman berhasil ditolak";
                        }
                    }

                    // =====================
                    // B. REVIEW PEMBATALAN
                    // =====================

                    else if (
                        booking.status ===
                        "cancellation_requested"
                    ) {
                        if (
                            ![
                                "approved",
                                "cancelled"
                            ].includes(status)
                        ) {
                            throw createError(
                                400,
                                "Permintaan pembatalan hanya dapat disetujui dengan cancelled atau ditolak dengan approved"
                            );
                        }

                        // Pembatalan disetujui
                        if (
                            status === "cancelled"
                        ) {
                            judul =
                                "Pembatalan Disetujui";

                            pesan =
                                "Permintaan pembatalan peminjaman ruangan kamu telah disetujui Admin.";

                            message =
                                "Pembatalan peminjaman berhasil disetujui";
                        }

                        // Pembatalan ditolak,
                        // booking tetap approved
                        else {
                            if (!catatan) {
                                throw createError(
                                    400,
                                    "Alasan penolakan pembatalan wajib diisi"
                                );
                            }

                            judul =
                                "Pembatalan Ditolak";

                            pesan =
                                `Permintaan pembatalan peminjaman kamu ditolak. Peminjaman tetap berlaku. Alasan: ${catatan}`;

                            message =
                                "Pembatalan ditolak dan peminjaman tetap disetujui";
                        }
                    }

                    // =====================
                    // C. STATUS SUDAH SELESAI
                    // =====================

                    else {
                        throw createError(
                            400,
                            "Peminjaman ini tidak dapat diproses kembali"
                        );
                    }

                    // Simpan keputusan Admin
                    await booking.update(
                        {
                            status,
                            reviewed_by:
                                req.user.id,
                            catatan_admin:
                                catatan
                        },
                        { transaction }
                    );

                    // Notifikasi untuk User
                    await notifyUser(
                        booking,
                        judul,
                        pesan,
                        transaction
                    );

                    return {
                        booking,
                        message
                    };
                }
            );

        return res.status(200).json({
            success: true,
            message: result.message,
            data: result.booking
        });

    } catch (error) {
        return sendError(
            res,
            error,
            "Gagal memproses peminjaman"
        );
    }
}

// =========================
// EXPORT
// =========================

module.exports = {
    getAllBookings,
    getMyBookings,
    getBookingById,
    createBooking,
    updateBooking,
    cancelBooking,
    reviewBooking
};