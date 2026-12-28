const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Booking = sequelize.define(
    "Booking",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        room_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        tanggal_peminjaman: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },

        jam_mulai: {
            type: DataTypes.TIME,
            allowNull: false
        },

        jam_selesai: {
            type: DataTypes.TIME,
            allowNull: false
        },

        tujuan: {
            type: DataTypes.TEXT,
            allowNull: false
        },

        status: {
            type: DataTypes.ENUM(
                "pending",
                "approved",
                "rejected",
                "cancelled",
                "cancellation_requested"
            ),
            allowNull: false,
            defaultValue: "pending"
        },

        reviewed_by: {
            type: DataTypes.INTEGER,
            allowNull: true
        },

        catatan_admin: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    },
    {
        tableName: "bookings",
        timestamps: true,
        underscored: true
    }
);

module.exports = Booking;