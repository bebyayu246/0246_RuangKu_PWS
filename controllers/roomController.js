const db = require("../models");

const Room = db.Room;
const Building = db.Building;
const Facility = db.Facility;

// Relasi yang ditampilkan bersama data ruangan
const roomIncludes = [
    {
        model: Building,
        as: "building",
        attributes: ["id", "nama_gedung"]
    },
    {
        model: Facility,
        as: "facilities",
        attributes: ["id", "nama_fasilitas", "deskripsi"],
        through: {
            attributes: []
        }
    }
];

// 1. Menampilkan semua ruangan beserta gedung dan fasilitas
async function getAllRooms(req, res) {
    try {
        const rooms = await Room.findAll({
            include: roomIncludes,
            order: [["id", "ASC"]]
        });

        return res.status(200).json({
            success: true,
            message: "Data ruangan berhasil diambil",
            data: rooms
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mengambil data ruangan",
            error: error.message
        });
    }
}

// 2. Menampilkan detail ruangan beserta fasilitas
async function getRoomById(req, res) {
    try {
        const { id } = req.params;

        const room = await Room.findByPk(id, {
            include: roomIncludes
        });

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Ruangan tidak ditemukan"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Detail ruangan berhasil diambil",
            data: room
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mengambil detail ruangan",
            error: error.message
        });
    }
}

// 3. Menampilkan ruangan berdasarkan gedung
async function getRoomsByBuilding(req, res) {
    try {
        const { buildingId } = req.params;

        const building = await Building.findByPk(buildingId);

        if (!building) {
            return res.status(404).json({
                success: false,
                message: "Gedung tidak ditemukan"
            });
        }

        const rooms = await Room.findAll({
            where: {
                building_id: buildingId
            },
            include: roomIncludes,
            order: [["id", "ASC"]]
        });

        return res.status(200).json({
            success: true,
            message: "Data ruangan berdasarkan gedung berhasil diambil",
            data: rooms
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mengambil data ruangan",
            error: error.message
        });
    }
}

// 4. Menambahkan ruangan
async function createRoom(req, res) {
    try {
        const {
            building_id,
            nama_ruangan,
            kapasitas,
            deskripsi,
            status
        } = req.body;

        if (!building_id || !nama_ruangan || !kapasitas) {
            return res.status(400).json({
                success: false,
                message: "Gedung, nama ruangan, dan kapasitas wajib diisi"
            });
        }

        const building = await Building.findByPk(building_id);

        if (!building) {
            return res.status(404).json({
                success: false,
                message: "Gedung tidak ditemukan"
            });
        }

        const room = await Room.create({
            building_id,
            nama_ruangan,
            kapasitas,
            deskripsi,
            status
        });

        const roomDetail = await Room.findByPk(room.id, {
            include: roomIncludes
        });

        return res.status(201).json({
            success: true,
            message: "Ruangan berhasil ditambahkan",
            data: roomDetail
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal menambahkan ruangan",
            error: error.message
        });
    }
}

// 5. Memperbarui ruangan
async function updateRoom(req, res) {
    try {
        const { id } = req.params;

        const room = await Room.findByPk(id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Ruangan tidak ditemukan"
            });
        }

        const {
            building_id,
            nama_ruangan,
            kapasitas,
            deskripsi,
            status
        } = req.body;

        if (building_id !== undefined) {
            const building = await Building.findByPk(building_id);

            if (!building) {
                return res.status(404).json({
                    success: false,
                    message: "Gedung tidak ditemukan"
                });
            }
        }

        await room.update({
            building_id,
            nama_ruangan,
            kapasitas,
            deskripsi,
            status
        });

        const roomDetail = await Room.findByPk(room.id, {
            include: roomIncludes
        });

        return res.status(200).json({
            success: true,
            message: "Ruangan berhasil diperbarui",
            data: roomDetail
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal memperbarui ruangan",
            error: error.message
        });
    }
}

// 6. Menghapus ruangan
async function deleteRoom(req, res) {
    try {
        const { id } = req.params;

        const room = await Room.findByPk(id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Ruangan tidak ditemukan"
            });
        }

        await room.destroy();

        return res.status(200).json({
            success: true,
            message: "Ruangan berhasil dihapus"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal menghapus ruangan",
            error: error.message
        });
    }
}

module.exports = {
    getAllRooms,
    getRoomById,
    getRoomsByBuilding,
    createRoom,
    updateRoom,
    deleteRoom
};