const jwt = require('jsonwebtoken');
const User = require('../models/User');

// runs before the protected routes: checks the token cookie
// sessionEnded: true tells the frontend to sign the user out
const authenticateToken = async (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ success: false, sessionEnded: true, message: 'Access denied. Please sign in.' });
    }

    let verified;
    try {
        verified = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return res.status(403).json({ success: false, sessionEnded: true, message: 'Invalid or expired token. Please sign in again.' });
    }

    // only one admin at a time: this token must be the newest admin session
    if (verified.role === 'admin') {
        const admin = await User.findById(verified.id);
        if (!admin || admin.sessionId !== verified.sessionId) {
            const message = admin && admin.sessionId
                ? 'You were signed out because an admin signed in on another device.'
                : 'Your admin session has ended. Please sign in again.';
            return res.status(401).json({ success: false, sessionEnded: true, message });
        }
    }

    req.user = verified; // { id, role, sessionId for the admin }
    next();
};

module.exports = authenticateToken;
