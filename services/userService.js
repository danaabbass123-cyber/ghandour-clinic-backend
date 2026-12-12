const bcrypt = require('bcrypt');
const crypto = require('crypto');
const User = require("../models/User")

const signupService = async (name, phone, password) => {
    try {
        // is this phone already used?
        const existingUser = await User.findOne({ phone });
        if (existingUser && !existingUser.createdByAdmin) {
            const error = new Error("This phone number already has an account. Sign in instead.");
            error.statusCode = 400;
            throw error
        }

        // never save the real password: save its hash
        const hashedPass = await bcrypt.hash(password, 12);

        // the admin made this account for a walk-in patient: now the patient takes it over
        // with their own password (their bookings stay linked to it)
        if (existingUser) {
            existingUser.name = name;
            existingUser.password = hashedPass;
            existingUser.createdByAdmin = false;
            await existingUser.save();
            return {
                id: existingUser._id,
                name: existingUser.name,
                phone: existingUser.phone,
                role: existingUser.role
            }
        }

        const userToCreate = { name, phone, password: hashedPass };

        // save in db
        let newUser;
        try {
            newUser = await User.create(userToCreate);
        } catch (err) {
            // two sign ups with the same phone at the same moment: the unique index stops the second one
            if (err.code === 11000) {
                const error = new Error("This phone number already has an account. Sign in instead.");
                error.statusCode = 400;
                throw error
            }
            throw err;
        }
        return {
            id: newUser._id,
            name: newUser.name,
            phone: newUser.phone,
            role: newUser.role
        }
    } catch (err) {
        throw err;
    }
}

const loginService = async (phone, password) => {
    try {
        // find the user with this phone, then compare the password with the saved hash
        const user = await User.findOne({ phone });
        const isMatch = user ? await bcrypt.compare(password, user.password) : false;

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
}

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

module.exports = { signupService, loginService, startAdminSession, endAdminSession }
