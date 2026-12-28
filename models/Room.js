const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Room = sequelize.define(
    "Room",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        building_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        nama_ruangan: {
            type: DataTypes.STRING(100),
            allowNull: false
        },

        kapasitas: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        deskripsi: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        status: {
            type: DataTypes.ENUM("tersedia", "tidak_tersedia"),
            allowNull: false,
            defaultValue: "tersedia"
        }
    },
    {
        tableName: "rooms",
        timestamps: true,
        underscored: true
    }
);

module.exports = Room;
