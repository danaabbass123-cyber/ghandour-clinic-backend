const { validationResult } = require('express-validator');
const { signupService } = require('../services/userService');
const { sendToken } = require('./authController');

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

module.exports = { signupController }
