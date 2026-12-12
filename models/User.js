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
    }
});

const User = mongoose.model('User', userSchema);
module.exports = User;
