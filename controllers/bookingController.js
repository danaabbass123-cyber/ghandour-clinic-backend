const { validationResult } = require("express-validator");
const { insertBooking, insertManualBooking, getAllBookings, getUserBookings, cancelBooking, fulfillBooking } = require("../services/bookingService");

// same error answer for all the booking controllers
const sendError = (res, err) => {
    const statusCode = err.statusCode || 500;

    return res.status(statusCode).json({
        success: false,
        error: err.message,
        message: statusCode === 500 ? 'Server error' : err.message,
    })
}

const sendValidationError = (res, errors) => {
    return res.status(400).json({
        success: false,
        error: errors.array(),
        message: 'Validation error'
    })
}

const insertBookingController = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return sendValidationError(res, errors);
        }

        const { appointmentId } = req.params;
        const userId = req.user.id; // from the token

        const response = await insertBooking(appointmentId, userId);
        res.status(201).json({
            success: true,
            data: response,
            message: 'Booking Confirmed Successfully'
        })

    } catch (err) {
        return sendError(res, err);
    }
}

const insertManualBookingController = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return sendValidationError(res, errors);
        }

        const { appointmentId } = req.params;
        const { name, phone } = req.body;

        const response = await insertManualBooking(appointmentId, name, phone);
        res.status(201).json({
            success: true,
            data: response,
            message: 'Booking Added Successfully'
        })

    } catch (err) {
        return sendError(res, err);
    }
}

const getAllBookingsController = async (req, res) => {
    try {
        const bookings = await getAllBookings();
        res.status(200).json({
            success: true,
            data: bookings,
            message: 'Bookings returned successfully'
        })

    } catch (err) {
        return sendError(res, err);
    }
}

const getUserBookingsController = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return sendValidationError(res, errors);
        }

        const userId = req.user.id; // from the token

        const bookings = await getUserBookings(userId);
        res.status(200).json({
            success: true,
            data: bookings,
            message: 'Bookings returned successfully'
        })

    } catch (err) {
        return sendError(res, err);
    }
}

const cancelBookingController = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return sendValidationError(res, errors);
        }

        const { id } = req.params;

        const response = await cancelBooking(id, req.user);
        res.status(200).json({
            success: true,
            data: response,
            message: 'Booking Cancelled Successfully'
        })

    } catch (err) {
        return sendError(res, err);
    }
}

const fulfillBookingController = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return sendValidationError(res, errors);
        }

        const { id } = req.params;

        const response = await fulfillBooking(id);
        res.status(200).json({
            success: true,
            data: response,
            message: 'Visit marked as done'
        })

    } catch (err) {
        return sendError(res, err);
    }
}

module.exports = { insertBookingController, insertManualBookingController, getAllBookingsController, getUserBookingsController, cancelBookingController, fulfillBookingController }
