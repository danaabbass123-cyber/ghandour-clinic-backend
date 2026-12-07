const Booking = require("../models/Booking");
const Appointment = require("../models/Appointment");
const User = require("../models/User");

// source: "Online" when the patient books on the website, "Manual" when the admin adds it
const insertBooking = async (appointmentId, userId, source = "Online") => {
    try {
        // get appointment
        const appointment = await Appointment.findById(appointmentId);

        // appointment found?
        if (!appointment) {
            const error = new Error("Appointment not found");
            error.statusCode = 404;
            throw error
        }

        // check availability
        if (appointment.isBooked) {
            const error = new Error("This appointment is already booked. Please choose another time.");
            error.statusCode = 400;
            throw error
        }

        // create the booking
        const newBooking = await Booking.create({
            user_id: userId,
            appointment_id: appointmentId,
            status: "confirmed",
            source
        });

        // mark the appointment as booked
        await Appointment.findByIdAndUpdate(appointmentId, {
            isBooked: true
        })

        return {
            id: newBooking._id
        }

    } catch (err) {
        throw err;
    }
}

// admin books for a patient who called or walked in
const insertManualBooking = async (appointmentId, name, phone) => {
    try {
        // does this patient already have an account?
        let user = await User.findOne({ phone });

        // if not, create one for them with a temporary password
        if (!user) {
            const tempPassword = "Temp@" + Math.random().toString(36).slice(2, 10);
            user = await User.create({ name, phone, password: tempPassword });
        }

        return await insertBooking(appointmentId, user._id, "Manual");
    } catch (err) {
        throw err;
    }
}

// all confirmed bookings (admin page)
const getAllBookings = async () => {
    try {
        const bookings = await Booking.find({ status: "confirmed" })
            .populate("user_id", "name phone")
            .populate("appointment_id");
        return bookings;
    } catch (err) {
        throw err;
    }
}

// the confirmed bookings of one user (account page)
const getUserBookings = async (userId) => {
    try {
        const bookings = await Booking.find({ user_id: userId, status: "confirmed" })
            .populate("user_id", "name phone")
            .populate("appointment_id");
        return bookings;
    } catch (err) {
        throw err;
    }
}

const cancelBooking = async (bookingId) => {
    try {
        const booking = await Booking.findById(bookingId);

        // booking found?
        if (!booking) {
            const error = new Error("Booking not found");
            error.statusCode = 404;
            throw error
        }

        if (booking.status === "cancelled") {
            const error = new Error("This booking is already cancelled");
            error.statusCode = 400;
            throw error
        }

        // cancel the booking
        booking.status = "cancelled";
        await booking.save();

        // free the appointment again
        await Appointment.findByIdAndUpdate(booking.appointment_id, {
            isBooked: false
        })

        return {
            id: booking._id
        }
    } catch (err) {
        throw err;
    }
}

module.exports = { insertBooking, insertManualBooking, getAllBookings, getUserBookings, cancelBooking }
