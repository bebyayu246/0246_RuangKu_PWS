const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Building = sequelize.define(
    "Building",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        nama_gedung: {
            type: DataTypes.STRING(100),
            allowNull: false
        },

        deskripsi: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        lokasi: {
            type: DataTypes.STRING(255),
            allowNull: true
        }
    },
    {
        tableName: "buildings",
        timestamps: true,
        underscored: true
    }
);

module.exports = Building;
