
const User = require("./User");
const Building = require("./Building");
const Room = require("./Room");
const Facility = require("./Facility");
const RoomFacility = require("./RoomFacility");
const Schedule = require("./Schedule");
const Booking = require("./Booking");
const Notification = require("./Notification");


// Relasi Building dan Room
Building.hasMany(Room, {
    foreignKey: "building_id",
    as: "rooms"
});

Room.belongsTo(Building, {
    foreignKey: "building_id",
    as: "building"
});

// Relasi Room dan Facility (Many-to-Many)
Room.belongsToMany(Facility, {
    through: RoomFacility,
    foreignKey: "room_id",
    otherKey: "facility_id",
    as: "facilities"
});

Facility.belongsToMany(Room, {
    through: RoomFacility,
    foreignKey: "facility_id",
    otherKey: "room_id",
    as: "rooms"
});

// Relasi Room dan Schedule
Room.hasMany(Schedule, {
    foreignKey: "room_id",
    as: "schedules"
});

Schedule.belongsTo(Room, {
    foreignKey: "room_id",
    as: "room"
});

// Relasi User dan Booking
User.hasMany(Booking, {
    foreignKey: "user_id",
    as: "bookings"
});

Booking.belongsTo(User, {
    foreignKey: "user_id",
    as: "user"
});

// Relasi Room dan Booking
Room.hasMany(Booking, {
    foreignKey: "room_id",
    as: "bookings"
});

Booking.belongsTo(Room, {
    foreignKey: "room_id",
    as: "room"
});

// Relasi Admin dan Booking
User.hasMany(Booking, {
    foreignKey: "reviewed_by",
    as: "reviewedBookings"
});

Booking.belongsTo(User, {
    foreignKey: "reviewed_by",
    as: "reviewer"
});

// Relasi User dan Notification
User.hasMany(Notification, {
    foreignKey: "user_id",
    as: "notifications"
});

Notification.belongsTo(User, {
    foreignKey: "user_id",
    as: "user"
});

// Relasi Booking dan Notification
Booking.hasMany(Notification, {
    foreignKey: "booking_id",
    as: "notifications"
});

Notification.belongsTo(Booking, {
    foreignKey: "booking_id",
    as: "booking"
});

module.exports = {
    User,
    Building,
    Room,
    Facility,
    RoomFacility,
    Schedule,
    Booking,
    Notification
};
