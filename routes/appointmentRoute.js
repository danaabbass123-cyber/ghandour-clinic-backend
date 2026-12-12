const express = require("express");
const { getFilteredAppointmentsController } = require("../controllers/appointmentController");
const { filterAppointmentsValidation } = require("../validators/appointmentValidation");
const router = express.Router();

router.query('/', filterAppointmentsValidation, getFilteredAppointmentsController);

module.exports = router;
