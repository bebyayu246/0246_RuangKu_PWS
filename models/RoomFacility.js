const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const RoomFacility = sequelize.define(
    "RoomFacility",
    {
        room_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            references: {
                model: "rooms",
                key: "id"
            }
        },

        facility_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            references: {
                model: "facilities",
                key: "id"
            }
        }
    },
    {
        tableName: "room_facilities",
        timestamps: false,
        underscored: true
    }
);

module.exports = RoomFacility;
