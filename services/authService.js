const bcrypt = require('bcrypt');
const crypto = require('crypto');
const User = require("../models/User");

const loginUser = async (phone, password) => {
    try {
        // find the user with this phone
        const user = await User.findOne({ phone: phone });
        if (!user) {
            // same message as a wrong password, so nobody can check which phones have an account
            const error = new Error("Wrong phone number or password.");
            error.statusCode = 401;
            throw error
        }

        // compare the password with the saved hash
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            const error = new Error("Wrong phone number or password.");
            error.statusCode = 401;
            throw error
        }

        return {
            id: user._id,
            name: user.name,
            phone: user.phone,
            role: user.role
        }
    } catch (err) {
        throw err;
    }
};

// only one admin session at a time: a new admin sign in ends every other admin session
const startAdminSession = async (userId) => {
    try {
        const sessionId = crypto.randomUUID();
        await User.updateMany({ role: "admin" }, { sessionId: null });
        await User.findByIdAndUpdate(userId, { sessionId });
        return sessionId;
    } catch (err) {
        throw err;
    }
}

// the admin logged out: nobody is signed in as admin anymore
const endAdminSession = async (userId, sessionId) => {
    try {
        await User.updateOne({ _id: userId, sessionId }, { sessionId: null });
    } catch (err) {
        throw err;
    }
}

module.exports = { loginUser, startAdminSession, endAdminSession }
