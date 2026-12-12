const { check, param } = require('express-validator');

const insertBookingValidation = [
  param('appointmentId')
    .isMongoId()
    .withMessage('Invalid appointment id'),
];

const insertManualBookingValidation = [
  param('appointmentId')
    .isMongoId()
    .withMessage('Invalid appointment id'),

  check('name')
    .notEmpty()
    .withMessage('Full name is required'),

  check('phone')
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^\+[1-9]\d{7,14}$/)
    .withMessage('Invalid phone number format. Use the international format, e.g., +96170123456'),
];

const cancelBookingValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid booking id'),
];

const fulfillBookingValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid booking id'),
];

module.exports = { insertBookingValidation, insertManualBookingValidation, cancelBookingValidation, fulfillBookingValidation }
