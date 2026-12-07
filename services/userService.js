const User = require("../models/User")

const signupService = async (name, phone, password) => {
    try {
        // is this phone already used?
        const existingUser = await User.findOne({ phone });
        if (existingUser) {
            const error = new Error("This phone number already has an account. Sign in instead.");
            error.statusCode = 400;
            throw error
        }

        const userToCreate = { name, phone, password };

        // save in db
        const newUser = await User.create(userToCreate);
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
        // find the user with this phone AND this password
        const user = await User.findOne({ phone });
        if (!user || user.password !== password) {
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

module.exports = { signupService, loginService }
