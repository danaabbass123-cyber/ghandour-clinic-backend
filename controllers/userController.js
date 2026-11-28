const { validationResult } = require('express-validator');
const { signupService } = require('../services/userService');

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
    res.status(500).json({
        success:false,
        message:"Server error",
        error: err.message
    })
 }
}

module.exports = { signupController }
