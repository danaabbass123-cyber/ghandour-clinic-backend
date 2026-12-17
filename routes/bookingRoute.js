const express = require("express");
const {
    insertBookingController,
    insertManualBookingController,
    getAllBookingsController,
    getUserBookingsController,
    cancelBookingController,
    fulfillBookingController
} = require("../controllers/bookingController");//they do the work
const {
    insertBookingValidation,
    insertManualBookingValidation,
    cancelBookingValidation,
    fulfillBookingValidation
} = require("../validators/bookingValidation");//val checks the data first
const authenticateToken = require("../middleware/authentication");
const isAdmin = require("../middleware/isAdmin");
const router = express.Router();

// admin only
router.get("/", authenticateToken, isAdmin, getAllBookingsController);
router.post("/manual/:appointmentId", authenticateToken, isAdmin, insertManualBookingValidation, insertManualBookingController);
router.patch("/:id/fulfill", authenticateToken, isAdmin, fulfillBookingValidation, fulfillBookingController);

// signed in users (the user id comes from the token, not from the request)
router.get("/me", authenticateToken, getUserBookingsController);
router.post("/:appointmentId", authenticateToken, insertBookingValidation, insertBookingController);
router.patch("/:id/cancel", authenticateToken, cancelBookingValidation, cancelBookingController);

module.exports = router;
