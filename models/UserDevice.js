const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const UserDevice = sequelize.define(
    "UserDevice",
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

        token: {
            type: DataTypes.TEXT,
            allowNull: false
        },

        token_hash: {
            type: DataTypes.STRING(64),
            allowNull: false,
            unique: true
        },

        platform: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: "android"
        }
    },
    {
        tableName: "user_devices",
        timestamps: true,
        underscored: true
    }
);

module.exports = UserDevice;