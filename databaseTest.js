const sequelize = require("./config/database");
const models = require("./models");

async function testDatabase() {
    try {
        await sequelize.authenticate();

        console.log("Koneksi database berhasil!");

        console.log(
            "Jumlah model berhasil dimuat:",
            Object.keys(models).length
        );

        await sequelize.close();
    } catch (error) {
        console.error("Gagal menguji database:", error);
    }
}

testDatabase();
