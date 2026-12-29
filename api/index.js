let app;
let initError = null;

try {
    app = require("../app");
} catch (error) {
    initError = error;
    console.error("Gagal inisialisasi app di Vercel:", error);
}

module.exports = (req, res) => {
    if (initError) {
        return res.status(500).json({
            success: false,
            message: "Gagal memuat server API",
            error: initError.message
        });
    }
    return app(req, res);
};
