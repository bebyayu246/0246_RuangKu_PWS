
const db = require("../models");

const Facility = db.Facility;

// Menampilkan semua fasilitas
async function getAllFacilities(req, res) {
    try {
        const facilities = await Facility.findAll();

        return res.status(200).json({
            success: true,
            message: "Data fasilitas berhasil diambil",
            data: facilities
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mengambil data fasilitas",
            error: error.message
        });
    }
}

// Menampilkan fasilitas berdasarkan ID
async function getFacilityById(req, res) {
    try {
        const facility = await Facility.findByPk(req.params.id);

        if (!facility) {
            return res.status(404).json({
                success: false,
                message: "Fasilitas tidak ditemukan"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Detail fasilitas berhasil diambil",
            data: facility
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mengambil detail fasilitas",
            error: error.message
        });
    }
}

// Menambahkan fasilitas
async function createFacility(req, res) {
    try {
        const { nama_fasilitas, deskripsi } = req.body;

        if (!nama_fasilitas) {
            return res.status(400).json({
                success: false,
                message: "Nama fasilitas wajib diisi"
            });
        }

        const facility = await Facility.create({
            nama_fasilitas,
            deskripsi
        });

        return res.status(201).json({
            success: true,
            message: "Fasilitas berhasil ditambahkan",
            data: facility
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal menambahkan fasilitas",
            error: error.message
        });
    }
}

// Memperbarui fasilitas
async function updateFacility(req, res) {
    try {
        const facility = await Facility.findByPk(req.params.id);

        if (!facility) {
            return res.status(404).json({
                success: false,
                message: "Fasilitas tidak ditemukan"
            });
        }

        const { nama_fasilitas, deskripsi } = req.body;

        await facility.update({
            nama_fasilitas,
            deskripsi
        });

        return res.status(200).json({
            success: true,
            message: "Fasilitas berhasil diperbarui",
            data: facility
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal memperbarui fasilitas",
            error: error.message
        });
    }
}

// Menghapus fasilitas
async function deleteFacility(req, res) {
    try {
        const facility = await Facility.findByPk(req.params.id);

        if (!facility) {
            return res.status(404).json({
                success: false,
                message: "Fasilitas tidak ditemukan"
            });
        }

        await facility.destroy();

        return res.status(200).json({
            success: true,
            message: "Fasilitas berhasil dihapus"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal menghapus fasilitas",
            error: error.message
        });
    }
}

module.exports = {
    getAllFacilities,
    getFacilityById,
    createFacility,
    updateFacility,
    deleteFacility
};
