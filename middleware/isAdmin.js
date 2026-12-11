// runs after authenticateToken: only the admin can continue
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Only the admin can do this.' });
    }
    next();
};

module.exports = isAdmin;
