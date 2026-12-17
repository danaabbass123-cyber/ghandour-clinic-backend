const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { loginUser, startAdminSession, endAdminSession } = require('../services/authService');

const cookieOptions = {
    httpOnly: true,     // Prevents client-side access (protects against XSS)
    sameSite: 'Strict', // Helps prevent CSRF attacks
    secure: false       // Should be true in production (HTTPS only)
};

// create the token (the user's "ID card") and put it in a cookie
// used by login, and by signup (signed up = signed in)
const sendToken = async (res, user) => {
    const payload = { id: user.id, role: user.role };

    // admin: the token also carries the session id (only the newest admin session stays valid)
    if (user.role === "admin") {
        payload.sessionId = await startAdminSession(user.id);
    }

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.cookie('token', token, {
        ...cookieOptions,
        maxAge: 3600000 // 1 hour in milliseconds (same as the token)
    });
}

const loginController = async (req, res) => {
    try {
        //check error from validation
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                error: errors.array()
            })
        }

        const { phone, password } = req.body;
        const user = await loginUser(phone, password);

        await sendToken(res, user);

        res.status(200).json({
            success: true,
            message: "Signed In Successfuly",
            data: user
        })
    } catch (err) {
        const statusCode = err.statusCode || 500;

        res.status(statusCode).json({
            success: false,
            message: statusCode === 500 ? "Server error" : err.message,
            error: err.message
        })
    }
};

// remove the token cookie
const logoutController = async (req, res) => {
    // admin: end the admin session in the database too
    try {
        const verified = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
        if (verified.role === "admin") {
            await endAdminSession(verified.id, verified.sessionId);
        }
    } catch (err) {
        // no token or expired token: nothing to end
    }

    res.clearCookie('token', cookieOptions);
    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    })
}

module.exports = {
    loginController,
    logoutController,
    sendToken
}
