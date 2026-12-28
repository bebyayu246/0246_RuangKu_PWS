
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Schedule = sequelize.define(
    "Schedule",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        room_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        nama_kegiatan: {
            type: DataTypes.STRING(150),
            allowNull: false
        },

        tanggal: {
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

        keterangan: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    },
    {
        tableName: "schedules",
        timestamps: true,
        underscored: true
    }
);

module.exports = Schedule;
