const sequelize = require("./config/database");
const models = require("./models");

async function createTables() {
    try {
        await sequelize.authenticate();

        console.log("Koneksi database berhasil!");

        await sequelize.sync();

        console.log("Semua tabel berhasil dibuat!");

        console.log(
            "Jumlah model:",
            Object.keys(models).length
        );

        await sequelize.close();
    } catch (error) {
        console.error("Gagal membuat tabel:", error);
        await sequelize.close();
        process.exitCode = 1;
    }
}

createTables();
