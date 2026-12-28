const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Facility = sequelize.define(
    "Facility",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        nama_fasilitas: {
            type: DataTypes.STRING(100),
            allowNull: false
        },

        deskripsi: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    },
    {
        tableName: "facilities",
        timestamps: true,
        underscored: true
    }
);

module.exports = Facility;
