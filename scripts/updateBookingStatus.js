const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

async function updateBookingStatus() {
    try {
        await sequelize.authenticate();

        console.log("Database berhasil terhubung");

        const queryInterface =
            sequelize.getQueryInterface();

        await queryInterface.changeColumn(
            "bookings",
            "status",
            {
                type: DataTypes.ENUM(
                    "pending",
                    "approved",
                    "rejected",
                    "cancelled",
                    "cancellation_requested"
                ),
                allowNull: false,
                defaultValue: "pending"
            }
        );

        console.log(
            "Status peminjaman berhasil diperbarui"
        );

        console.log(
            "Status baru: cancellation_requested"
        );

    } catch (error) {
        console.error(
            "Gagal memperbarui status peminjaman:",
            error.message
        );

        process.exitCode = 1;

    } finally {
        await sequelize.close();
    }
}

updateBookingStatus();