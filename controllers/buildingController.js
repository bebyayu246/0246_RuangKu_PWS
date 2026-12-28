const { Building } = require("../models");

// 1. Menampilkan semua gedung
async function getAllBuildings(req, res) {
    try {
        const buildings = await Building.findAll();

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil semua data gedung",
            data: buildings
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mengambil data gedung",
            error: error.message
        });
    }
}

// 2. Menampilkan detail gedung berdasarkan ID
async function getBuildingById(req, res) {
    try {
        const building = await Building.findByPk(
            req.params.id
        );

        if (!building) {
            return res.status(404).json({
                success: false,
                message: "Gedung tidak ditemukan"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil detail gedung",
            data: building
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mengambil detail gedung",
            error: error.message
        });
    }
}

// 3. Menambahkan gedung
async function createBuilding(req, res) {
    try {
        const {
            nama_gedung,
            deskripsi,
            lokasi
        } = req.body;

        // Validasi nama gedung
        if (
            typeof nama_gedung !== "string" ||
            !nama_gedung.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Nama gedung wajib diisi"
            });
        }

        // Validasi deskripsi
        if (
            typeof deskripsi !== "string" ||
            !deskripsi.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Deskripsi wajib diisi"
            });
        }

        // Validasi lokasi
        if (
            typeof lokasi !== "string" ||
            !lokasi.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Lokasi wajib diisi"
            });
        }

        const building = await Building.create({
            nama_gedung: nama_gedung.trim(),
            deskripsi: deskripsi.trim(),
            lokasi: lokasi.trim()
        });

        return res.status(201).json({
            success: true,
            message: "Gedung berhasil ditambahkan",
            data: building
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal menambahkan gedung",
            error: error.message
        });
    }
}

// 4. Mengubah data gedung
async function updateBuilding(req, res) {
    try {
        const building = await Building.findByPk(
            req.params.id
        );

        if (!building) {
            return res.status(404).json({
                success: false,
                message: "Gedung tidak ditemukan"
            });
        }

        const {
            nama_gedung,
            deskripsi,
            lokasi
        } = req.body;

        // Validasi nama gedung
        if (
            typeof nama_gedung !== "string" ||
            !nama_gedung.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Nama gedung wajib diisi"
            });
        }

        // Validasi deskripsi
        if (
            typeof deskripsi !== "string" ||
            !deskripsi.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Deskripsi wajib diisi"
            });
        }

        // Validasi lokasi
        if (
            typeof lokasi !== "string" ||
            !lokasi.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Lokasi wajib diisi"
            });
        }

        await building.update({
            nama_gedung: nama_gedung.trim(),
            deskripsi: deskripsi.trim(),
            lokasi: lokasi.trim()
        });

        return res.status(200).json({
            success: true,
            message: "Data gedung berhasil diperbarui",
            data: building
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal memperbarui data gedung",
            error: error.message
        });
    }
}

// 5. Menghapus gedung
async function deleteBuilding(req, res) {
    try {
        const building = await Building.findByPk(
            req.params.id
        );

        if (!building) {
            return res.status(404).json({
                success: false,
                message: "Gedung tidak ditemukan"
            });
        }

        await building.destroy();

        return res.status(200).json({
            success: true,
            message: "Gedung berhasil dihapus"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal menghapus gedung",
            error: error.message
        });
    }
}

module.exports = {
    getAllBuildings,
    getBuildingById,
    createBuilding,
    updateBuilding,
    deleteBuilding
};