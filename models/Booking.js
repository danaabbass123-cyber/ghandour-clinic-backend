const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    appointment_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Appointment',
        required: true
    },
    status: {
        type: String,
        required: true,
        // confirmed = upcoming (not fulfilled yet), fulfilled = the patient came, cancelled
        enum: ['confirmed', 'fulfilled', 'cancelled'],
        default: 'confirmed'
    },
    source: {
        type: String,
        required: true,
        enum: ['Online', 'Manual'],
        default: 'Online'
    }
});

const Booking = mongoose.model('Booking', bookingSchema);
module.exports = Booking;
