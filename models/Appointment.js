const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true
    },
    starttime: {
        type: String,
        required: true
    },
    endtime: {
        type: String,
        required: true
    },
    branch: {
        type: String,
        required: true,
        enum: ['Nabatieh', 'Ghaziyeh']
    },
    isBooked: {
        type: Boolean,
        required: true,
        default: false
    }
});

const Appointment = mongoose.model('Appointment', appointmentSchema);
module.exports = Appointment;
