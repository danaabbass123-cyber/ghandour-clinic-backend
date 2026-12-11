const jwt = require('jsonwebtoken');

// runs before the protected routes: checks the token cookie
const authenticateToken = (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ success: false, message: 'Access denied. Please sign in.' });
    }

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified; // { id, role }
        next();
    } catch (err) {
        return res.status(403).json({ success: false, message: 'Invalid or expired token. Please sign in again.' });
    }
};

module.exports = authenticateToken;
