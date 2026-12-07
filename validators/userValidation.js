const { check } = require('express-validator');

const signupValidation = [
  check('name')
    .notEmpty()
    .withMessage('Full name is required'),

  check('phone')
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^\+[1-9]\d{7,14}$/)
    .withMessage('Invalid phone number format. Use the international format, e.g., +96170123456'),

  check('password')
    .isLength({ min: 8 })
    .withMessage('Your password is too short')
    .isStrongPassword()
    .withMessage('Use a combination of lowercase, uppercase, numbers, and special characters for your password'),

  check('password2')
    .custom((value, { req }) => value === req.body.password)
    .withMessage("The passwords don't match"),
];
const loginValidation = [
  check('phone')
    .notEmpty()
    .withMessage('Phone number is required'),

  check('password')
    .notEmpty()
    .withMessage('Password is required'),
];

module.exports = { signupValidation, loginValidation }
