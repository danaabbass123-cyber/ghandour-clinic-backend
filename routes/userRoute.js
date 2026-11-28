const express = require("express");
const { signupController } = require("../controllers/userController");
const { signupValidation } = require("../validators/userValidation");
const router = express.Router();

router.post('/signup', signupValidation, signupController);

module.exports = router;
