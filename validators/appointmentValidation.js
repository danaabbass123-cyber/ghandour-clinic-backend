const { check } = require('express-validator');

// the filters are optional, but if they are sent they must be valid
const filterAppointmentsValidation = [
  check('branch')
    .optional()
    .isIn(['Nabatieh', 'Ghaziyeh'])
    .withMessage('Branch must be Nabatieh or Ghaziyeh'),

  check('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date. Use the format YYYY-MM-DD'),

  check('isBooked')
    .optional()
    .isBoolean({ strict: true })
    .withMessage('isBooked must be true or false'),
];

module.exports = { filterAppointmentsValidation }
