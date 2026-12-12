const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['patient', 'admin'],
        default: 'patient'
    },
    // admin only: the id of the one active admin session (null = nobody signed in)
    sessionId: {
        type: String,
        default: null
    },
    // true = made by the admin for a walk-in patient (the patient can claim it by signing up)
    createdByAdmin: {
        type: Boolean,
        default: false
    },
    // short lock while a booking for this user is being saved (stops double bookings)
    bookingLockUntil: {
        type: Date,
        default: null
    }
});

const User = mongoose.model('User', userSchema);
module.exports = User;
