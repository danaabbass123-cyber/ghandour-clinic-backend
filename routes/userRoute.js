const express = require("express");
const { signupController, loginController } = require("../controllers/userController");
const { signupValidation, loginValidation } = require("../validators/userValidation");
const router = express.Router();

router.post('/signup', signupValidation, signupController);
router.post('/login', loginValidation, loginController);

module.exports = router;
