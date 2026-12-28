const { Op } = require("sequelize");
const sequelize = require("../config/database");
const db = require("../models");

const Schedule = db.Schedule;
const Room = db.Room;
const Booking = db.Booking;

// Status booking yang masih memakai ruangan
const ACTIVE_BOOKING_STATUSES = [
    "approved",
    "cancellation_requested"
];

// Membuat error dengan kode HTTP
function createError(statusCode, message) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

// Menangani error controller
function handleError(res, error) {
    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Terjadi kesalahan server"
    });
}

// Validasi ID
function isValidId(id) {
    return Number.isInteger(Number(id)) && Number(id) > 0;
}

// Validasi tanggal YYYY-MM-DD
function isValidDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

// Validasi waktu HH:mm atau HH:mm:ss
function isValidTime(value) {
    return (
        typeof value === "string" &&
        /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value)
    );
}

// Menyamakan format waktu
function normalizeTime(value) {
    return value.length === 5 ? `${value}:00` : value;
}

// Relasi jadwal, ruangan dan gedung
function scheduleIncludes() {
    return [
        {
            model: Room,
            as: "room",
            include: [
                {
                    model: db.Building,
                    as: "building",
                    attributes: ["id", "nama_gedung"]
                }
            ]
        }
    ];
}

// Mengunci ruangan secara berurutan
// Supaya perubahan jadwal pada ruangan yang sama tidak bersamaan
async function lockRooms(roomIds, transaction) {
    const ids = [...new Set(roomIds.map(Number))]
        .sort((a, b) => a - b);

    const rooms = {};

    for (const id of ids) {
        const room = await Room.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!room) {
            throw createError(404, "Ruangan tidak ditemukan");
        }

        rooms[id] = room;
    }

    return rooms;
}

// Validasi data jadwal
function validateSchedule(data) {
    if (!isValidId(data.room_id)) {
        throw createError(400, "ID ruangan tidak valid");
    }

    if (
        typeof data.nama_kegiatan !== "string" ||
        !data.nama_kegiatan.trim()
    ) {
        throw createError(400, "Nama kegiatan wajib diisi");
    }

    if (data.nama_kegiatan.trim().length > 150) {
        throw createError(400, "Nama kegiatan maksimal 150 karakter");
    }

    if (!isValidDate(data.tanggal)) {
        throw createError(400, "Format tanggal tidak valid");
    }

    if (
        !isValidTime(data.jam_mulai) ||
        !isValidTime(data.jam_selesai)
    ) {
        throw createError(400, "Format jam tidak valid");
    }

    if (
        normalizeTime(data.jam_mulai) >=
        normalizeTime(data.jam_selesai)
    ) {
        throw createError(
            400,
            "Jam selesai harus lebih besar dari jam mulai"
        );
    }

    if (
        data.keterangan !== undefined &&
        data.keterangan !== null &&
        typeof data.keterangan !== "string"
    ) {
        throw createError(400, "Keterangan tidak valid");
    }
}

// Mengecek bentrok dengan jadwal lain
async function checkScheduleConflict(
    roomId,
    tanggal,
    jamMulai,
    jamSelesai,
    transaction,
    excludeId = null
) {
    const where = {
        room_id: roomId,
        tanggal,
        jam_mulai: {
            [Op.lt]: normalizeTime(jamSelesai)
        },
        jam_selesai: {
            [Op.gt]: normalizeTime(jamMulai)
        }
    };

    if (excludeId !== null) {
        where.id = {
            [Op.ne]: excludeId
        };
    }

    return await Schedule.findOne({
        where,
        transaction,
        lock: transaction.LOCK.UPDATE
    });
}

// Mengecek bentrok dengan booking yang aktif
async function checkBookingConflict(
    roomId,
    tanggal,
    jamMulai,
    jamSelesai,
    transaction
) {
    return await Booking.findOne({
        where: {
            room_id: roomId,
            tanggal_peminjaman: tanggal,
            status: {
                [Op.in]: ACTIVE_BOOKING_STATUSES
            },
            jam_mulai: {
                [Op.lt]: normalizeTime(jamSelesai)
            },
            jam_selesai: {
                [Op.gt]: normalizeTime(jamMulai)
            }
        },
        transaction,
        lock: transaction.LOCK.UPDATE
    });
}

// Mengambil semua jadwal
// User dan Admin dapat mengakses
async function getAllSchedules(req, res) {
    try {
        const schedules = await Schedule.findAll({
            include: scheduleIncludes(),
            order: [
                ["tanggal", "ASC"],
                ["jam_mulai", "ASC"]
            ]
        });

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil semua jadwal",
            data: schedules
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// Mengambil detail jadwal berdasarkan ID
async function getScheduleById(req, res) {
    try {
        if (!isValidId(req.params.id)) {
            throw createError(400, "ID jadwal tidak valid");
        }

        const schedule = await Schedule.findByPk(
            req.params.id,
            {
                include: scheduleIncludes()
            }
        );

        if (!schedule) {
            throw createError(404, "Jadwal tidak ditemukan");
        }

        return res.status(200).json({
            success: true,
            message: "Detail jadwal berhasil diambil",
            data: schedule
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// Mengambil jadwal berdasarkan ruangan
async function getSchedulesByRoom(req, res) {
    try {
        const { roomId } = req.params;

        if (!isValidId(roomId)) {
            throw createError(400, "ID ruangan tidak valid");
        }

        const room = await Room.findByPk(roomId);

        if (!room) {
            throw createError(404, "Ruangan tidak ditemukan");
        }

        const schedules = await Schedule.findAll({
            where: {
                room_id: roomId
            },
            include: scheduleIncludes(),
            order: [
                ["tanggal", "ASC"],
                ["jam_mulai", "ASC"]
            ]
        });

        return res.status(200).json({
            success: true,
            message: "Jadwal ruangan berhasil diambil",
            data: schedules
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// Menambahkan jadwal
// Khusus Admin
async function createSchedule(req, res) {
    try {
        const {
            room_id,
            nama_kegiatan,
            tanggal,
            jam_mulai,
            jam_selesai,
            keterangan
        } = req.body;

        const data = {
            room_id,
            nama_kegiatan,
            tanggal,
            jam_mulai,
            jam_selesai,
            keterangan
        };

        validateSchedule(data);

        const schedule = await sequelize.transaction(
            async (transaction) => {

                // Kunci ruangan sebelum mengecek bentrok
                await lockRooms([room_id], transaction);

                const scheduleConflict =
                    await checkScheduleConflict(
                        room_id,
                        tanggal,
                        jam_mulai,
                        jam_selesai,
                        transaction
                    );

                if (scheduleConflict) {
                    throw createError(
                        409,
                        "Jadwal bertabrakan dengan jadwal lain di ruangan ini"
                    );
                }

                const bookingConflict =
                    await checkBookingConflict(
                        room_id,
                        tanggal,
                        jam_mulai,
                        jam_selesai,
                        transaction
                    );

                if (bookingConflict) {
                    throw createError(
                        409,
                        "Jadwal bertabrakan dengan peminjaman ruangan yang masih aktif"
                    );
                }

                return await Schedule.create(
                    {
                        room_id: Number(room_id),
                        nama_kegiatan: nama_kegiatan.trim(),
                        tanggal,
                        jam_mulai: normalizeTime(jam_mulai),
                        jam_selesai: normalizeTime(jam_selesai),
                        keterangan: keterangan ?? null
                    },
                    { transaction }
                );
            }
        );

        return res.status(201).json({
            success: true,
            message: "Jadwal berhasil ditambahkan",
            data: schedule
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// Memperbarui jadwal
// Khusus Admin
async function updateSchedule(req, res) {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            throw createError(400, "ID jadwal tidak valid");
        }

        const existingSchedule = await Schedule.findByPk(id);

        if (!existingSchedule) {
            throw createError(404, "Jadwal tidak ditemukan");
        }

        const oldRoomId = existingSchedule.room_id;
        const requestedRoomId =
            req.body.room_id ?? existingSchedule.room_id;

        if (!isValidId(requestedRoomId)) {
            throw createError(400, "ID ruangan tidak valid");
        }

        const schedule = await sequelize.transaction(
            async (transaction) => {

                // Kunci ruangan lama dan baru
                await lockRooms(
                    [oldRoomId, requestedRoomId],
                    transaction
                );

                const currentSchedule =
                    await Schedule.findByPk(id, {
                        transaction,
                        lock: transaction.LOCK.UPDATE
                    });

                if (!currentSchedule) {
                    throw createError(
                        404,
                        "Jadwal tidak ditemukan"
                    );
                }

                // Mencegah perubahan bersamaan yang tidak terduga
                if (currentSchedule.room_id !== oldRoomId) {
                    throw createError(
                        409,
                        "Jadwal sudah berubah, silakan ulangi"
                    );
                }

                const data = {
                    room_id:
                        req.body.room_id ??
                        currentSchedule.room_id,

                    nama_kegiatan:
                        req.body.nama_kegiatan ??
                        currentSchedule.nama_kegiatan,

                    tanggal:
                        req.body.tanggal ??
                        currentSchedule.tanggal,

                    jam_mulai:
                        req.body.jam_mulai ??
                        currentSchedule.jam_mulai,

                    jam_selesai:
                        req.body.jam_selesai ??
                        currentSchedule.jam_selesai,

                    keterangan:
                        req.body.keterangan !== undefined
                            ? req.body.keterangan
                            : currentSchedule.keterangan
                };

                validateSchedule(data);

                const scheduleConflict =
                    await checkScheduleConflict(
                        data.room_id,
                        data.tanggal,
                        data.jam_mulai,
                        data.jam_selesai,
                        transaction,
                        currentSchedule.id
                    );

                if (scheduleConflict) {
                    throw createError(
                        409,
                        "Jadwal bertabrakan dengan jadwal lain di ruangan ini"
                    );
                }

                const bookingConflict =
                    await checkBookingConflict(
                        data.room_id,
                        data.tanggal,
                        data.jam_mulai,
                        data.jam_selesai,
                        transaction
                    );

                if (bookingConflict) {
                    throw createError(
                        409,
                        "Jadwal bertabrakan dengan peminjaman ruangan yang masih aktif"
                    );
                }

                await currentSchedule.update(
                    {
                        room_id: Number(data.room_id),
                        nama_kegiatan:
                            data.nama_kegiatan.trim(),
                        tanggal: data.tanggal,
                        jam_mulai:
                            normalizeTime(data.jam_mulai),
                        jam_selesai:
                            normalizeTime(data.jam_selesai),
                        keterangan: data.keterangan
                    },
                    { transaction }
                );

                return currentSchedule;
            }
        );

        return res.status(200).json({
            success: true,
            message: "Jadwal berhasil diperbarui",
            data: schedule
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// Menghapus jadwal
// Khusus Admin
async function deleteSchedule(req, res) {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            throw createError(400, "ID jadwal tidak valid");
        }

        const existingSchedule = await Schedule.findByPk(id);

        if (!existingSchedule) {
            throw createError(404, "Jadwal tidak ditemukan");
        }

        await sequelize.transaction(async (transaction) => {
            await lockRooms(
                [existingSchedule.room_id],
                transaction
            );

            const schedule = await Schedule.findByPk(id, {
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!schedule) {
                throw createError(404, "Jadwal tidak ditemukan");
            }

            if (
                schedule.room_id !== existingSchedule.room_id
            ) {
                throw createError(
                    409,
                    "Jadwal sudah berubah, silakan ulangi"
                );
            }

            await schedule.destroy({ transaction });
        });

        return res.status(200).json({
            success: true,
            message: "Jadwal berhasil dihapus"
        });
    } catch (error) {
        return handleError(res, error);
    }
}

module.exports = {
    getAllSchedules,
    getScheduleById,
    getSchedulesByRoom,
    createSchedule,
    updateSchedule,
    deleteSchedule
};