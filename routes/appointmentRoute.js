const express = require("express");
const { getFilteredAppointmentsController } = require("../controllers/appointmentController");
const router = express.Router();

router.query('/', getFilteredAppointmentsController);

module.exports = router;
