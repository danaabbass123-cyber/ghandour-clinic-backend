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
    userBookingsValidation,
    cancelBookingValidation
} = require("../validators/bookingValidation");
const router = express.Router();

router.get("/", getAllBookingsController);
router.get("/user/:userId", userBookingsValidation, getUserBookingsController);
router.post("/manual/:appointmentId", insertManualBookingValidation, insertManualBookingController);
router.post("/:appointmentId", insertBookingValidation, insertBookingController);
router.patch("/:id/cancel", cancelBookingValidation, cancelBookingController);

module.exports = router;
