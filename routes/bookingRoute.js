const express = require("express");
const {
    insertBookingController,
    insertManualBookingController,
    getAllBookingsController,
    getUserBookingsController,
    cancelBookingController
} = require("../controllers/bookingController");
const {
    insertBookingValidation,
    insertManualBookingValidation,
    cancelBookingValidation
} = require("../validators/bookingValidation");
const authenticateToken = require("../middleware/authentication");
const isAdmin = require("../middleware/isAdmin");
const router = express.Router();

// admin only
router.get("/", authenticateToken, isAdmin, getAllBookingsController);
router.post("/manual/:appointmentId", authenticateToken, isAdmin, insertManualBookingValidation, insertManualBookingController);

// signed in users (the user id comes from the token, not from the request)
router.get("/me", authenticateToken, getUserBookingsController);
router.post("/:appointmentId", authenticateToken, insertBookingValidation, insertBookingController);
router.patch("/:id/cancel", authenticateToken, cancelBookingValidation, cancelBookingController);

module.exports = router;
