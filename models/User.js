const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const User = sequelize.define(
    "User",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        nama: {
            type: DataTypes.STRING(100),
            allowNull: false
        },

        email: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },

        password_hash: {
            type: DataTypes.STRING(255),
            allowNull: false
        },

        refresh_token: {
        type: DataTypes.TEXT,
        allowNull: true
        },

        refresh_token_expires_at: {
        type: DataTypes.DATE,
        allowNull: true
        },

        role: {
            type: DataTypes.ENUM("user", "admin"),
            allowNull: false,
            defaultValue: "user"
        }       
    },
    {
        tableName: "users",
        timestamps: true,
        underscored: true
    }
);

module.exports = User;
