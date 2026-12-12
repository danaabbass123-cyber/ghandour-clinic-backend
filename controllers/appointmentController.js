const { validationResult } = require("express-validator");
const { getFilteredAppointments } = require("../services/appointmentService");

const getFilteredAppointmentsController = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                error: errors.array()
            });
        }

        const { branch, date, isBooked } = req.body;

        const appointments = await getFilteredAppointments({ branch, date, isBooked });

        res.status(200).json({
            success: true,
            message: "Appointments returned successfully",
            data: appointments
        });
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: err.message
        });
    }
};

module.exports = { getFilteredAppointmentsController }
