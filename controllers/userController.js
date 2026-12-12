const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { signupService, loginService, startAdminSession, endAdminSession } = require('../services/userService');

const cookieOptions = {
    httpOnly: true,     // JavaScript in the browser can't read it (protects against XSS)
    sameSite: 'Strict', // not sent from other websites (protects against CSRF)
    secure: false       // should be true in production (HTTPS only)
};

// create the token (the user's "ID card") and put it in a cookie
const sendToken = async (res, user) => {
    const payload = { id: user.id, role: user.role };

    // admin: the token also carries the session id (only the newest admin session stays valid)
    if (user.role === "admin") {
        payload.sessionId = await startAdminSession(user.id);
    }

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.cookie('token', token, { ...cookieOptions, maxAge: 3600000 }); // 1 hour, same as the token
}

const signupController = async (req,res)=>{
 try{

    //check error from validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success:false,
            message:"Validation error",
            error: errors.array()
        })
    }

    // call service
    const { name, phone, password } = req.body;
    const response = await signupService(name, phone, password);

    // signed up = signed in
    await sendToken(res, response);

    res.status(201).json({
        success:true,
        message:"Signed Up Successfuly",
        data: response
    })

 }catch(err){
    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success:false,
        message: statusCode === 500 ? "Server error" : err.message,
        error: err.message
    })
 }
}

const loginController = async (req,res)=>{
 try{

    //check error from validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success:false,
            message:"Validation error",
            error: errors.array()
        })
    }

    // call service
    const { phone, password } = req.body;
    const response = await loginService(phone, password);

    await sendToken(res, response);

    res.status(200).json({
        success:true,
        message:"Signed In Successfuly",
        data: response
    })

 }catch(err){
    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success:false,
        message: statusCode === 500 ? "Server error" : err.message,
        error: err.message
    })
 }
}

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

module.exports = { signupController, loginController, logoutController }
