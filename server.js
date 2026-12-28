require("dotenv").config();

const app = require("./app");
const sequelize = require("./config/database");

// Import semua model dan relasinya
require("./models");

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await sequelize.authenticate();

        console.log("Database MySQL berhasil terhubung!");

        app.listen(PORT, () => {
            console.log(`Server berjalan di port ${PORT}`);
        });

    } catch (error) {
        console.error("Gagal menjalankan server:", error.message);
        process.exit(1);
    }
}

startServer();