const express = require("express");
const { signupController } = require("../controllers/userController");
const { loginController, logoutController } = require("../controllers/authController");
const { signupValidation, loginValidation } = require("../validators/userValidation");
const router = express.Router();

router.post('/signup', signupValidation, signupController);
router.post('/login', loginValidation, loginController);
router.post('/logout', logoutController);

module.exports = router;
