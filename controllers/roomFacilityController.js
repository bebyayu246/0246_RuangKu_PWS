const { Op } = require("sequelize");
const sequelize = require("../config/database");
const db = require("../models");

const Room = db.Room;
const Facility = db.Facility;
const RoomFacility = db.RoomFacility;


// =========================
// MENAMPILKAN FASILITAS
// BERDASARKAN RUANGAN
// =========================

async function getRoomFacilities(req, res) {
    try {
        const { roomId } = req.params;

        const room = await Room.findByPk(roomId, {
            include: [
                {
                    model: Facility,
                    as: "facilities"
                }
            ]
        });

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Ruangan tidak ditemukan"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Fasilitas ruangan berhasil diambil",
            data: room
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mengambil fasilitas ruangan",
            error: error.message
        });
    }
}


// =========================
// MENAMBAHKAN FASILITAS
// KE RUANGAN
// =========================

async function addFacilityToRoom(req, res) {
    try {
        const { roomId } = req.params;
        const { facility_id } = req.body;

        if (!facility_id) {
            return res.status(400).json({
                success: false,
                message: "ID fasilitas wajib diisi"
            });
        }

        const room = await Room.findByPk(roomId);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Ruangan tidak ditemukan"
            });
        }

        const facility = await Facility.findByPk(facility_id);

        if (!facility) {
            return res.status(404).json({
                success: false,
                message: "Fasilitas tidak ditemukan"
            });
        }

        const [roomFacility, created] =
            await RoomFacility.findOrCreate({
                where: {
                    room_id: roomId,
                    facility_id
                },
                defaults: {
                    room_id: roomId,
                    facility_id
                }
            });

        return res.status(created ? 201 : 200).json({
            success: true,
            message: created
                ? "Fasilitas berhasil ditambahkan ke ruangan"
                : "Fasilitas sudah terhubung dengan ruangan",
            data: roomFacility
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal menghubungkan fasilitas dengan ruangan",
            error: error.message
        });
    }
}


// =========================
// MENGHAPUS FASILITAS
// DARI RUANGAN
// =========================

async function removeFacilityFromRoom(req, res) {
    try {
        const { roomId, facilityId } = req.params;

        const roomFacility = await RoomFacility.findOne({
            where: {
                room_id: roomId,
                facility_id: facilityId
            }
        });

        if (!roomFacility) {
            return res.status(404).json({
                success: false,
                message: "Hubungan fasilitas dengan ruangan tidak ditemukan"
            });
        }

        await roomFacility.destroy();

        return res.status(200).json({
            success: true,
            message: "Fasilitas berhasil dihapus dari ruangan"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal menghapus fasilitas dari ruangan",
            error: error.message
        });
    }
}


// =========================
// MEMPERBARUI SELURUH
// FASILITAS RUANGAN
// =========================

async function updateRoomFacilities(req, res) {

    const roomId = Number(req.params.roomId);
    const { facility_ids } = req.body;

    // Validasi ID ruangan
    if (!Number.isInteger(roomId) || roomId <= 0) {
        return res.status(400).json({
            success: false,
            message: "ID ruangan tidak valid"
        });
    }

    // Validasi data fasilitas
    if (!Array.isArray(facility_ids)) {
        return res.status(400).json({
            success: false,
            message: "Data fasilitas harus berupa array"
        });
    }

    const facilityIds = facility_ids.map(Number);

    // Validasi setiap ID fasilitas
    const invalidFacility = facilityIds.some(
        id => !Number.isInteger(id) || id <= 0
    );

    if (invalidFacility) {
        return res.status(400).json({
            success: false,
            message: "Terdapat ID fasilitas yang tidak valid"
        });
    }

    // Menghilangkan ID yang duplikat
    const uniqueFacilityIds = [
        ...new Set(facilityIds)
    ];

    try {

        const result = await sequelize.transaction(
            async (transaction) => {

                // Memeriksa ruangan
                const room = await Room.findByPk(
                    roomId,
                    {
                        transaction,
                        lock: transaction.LOCK.UPDATE
                    }
                );

                if (!room) {
                    const error = new Error(
                        "Ruangan tidak ditemukan"
                    );

                    error.statusCode = 404;

                    throw error;
                }

                // Memeriksa seluruh fasilitas
                if (uniqueFacilityIds.length > 0) {

                    const facilities = await Facility.findAll({
                        where: {
                            id: {
                                [Op.in]: uniqueFacilityIds
                            }
                        },
                        transaction
                    });

                    if (
                        facilities.length !==
                        uniqueFacilityIds.length
                    ) {

                        const error = new Error(
                            "Terdapat fasilitas yang tidak ditemukan"
                        );

                        error.statusCode = 404;

                        throw error;
                    }
                }

                // Menghapus hubungan fasilitas lama
                await RoomFacility.destroy({
                    where: {
                        room_id: roomId
                    },
                    transaction
                });

                // Menambahkan fasilitas pilihan baru
                if (uniqueFacilityIds.length > 0) {

                    const newRoomFacilities =
                        uniqueFacilityIds.map(
                            facilityId => ({
                                room_id: roomId,
                                facility_id: facilityId
                            })
                        );

                    await RoomFacility.bulkCreate(
                        newRoomFacilities,
                        {
                            transaction
                        }
                    );
                }

                // Mengambil hasil terbaru
                const updatedRoom = await Room.findByPk(
                    roomId,
                    {
                        include: [
                            {
                                model: Facility,
                                as: "facilities"
                            }
                        ],
                        transaction
                    }
                );

                return updatedRoom;
            }
        );

        return res.status(200).json({
            success: true,
            message: "Fasilitas ruangan berhasil diperbarui",
            data: result
        });

    } catch (error) {

        return res.status(
            error.statusCode || 500
        ).json({
            success: false,
            message:
                error.statusCode
                    ? error.message
                    : "Gagal memperbarui fasilitas ruangan",
            error: error.message
        });
    }
}


// =========================
// EXPORT FUNCTION
// =========================

module.exports = {
    getRoomFacilities,
    addFacilityToRoom,
    removeFacilityFromRoom,
    updateRoomFacilities
};