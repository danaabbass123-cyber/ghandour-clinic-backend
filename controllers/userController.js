const { validationResult } = require('express-validator');
const { signupService, loginService } = require('../services/userService');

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

module.exports = { signupController, loginController }
