const Booking = require("../models/Booking");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const bcrypt = require("bcrypt");

// today at 00:00 UTC (appointments are saved as midnight UTC of their day)
const startOfToday = () => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

const formatDay = (date) => date.toISOString().slice(0, 10);


const insertBooking = async (appointmentId, userId, source = "Online") => {
    try {
        
        const appointment = await Appointment.findById(appointmentId);

       
        if (!appointment) {
            const error = new Error("Appointment not found");
            error.statusCode = 404;
            throw error
        }

        
        if (appointment.isBooked) {
            const error = new Error("This appointment is already booked. Please choose another time.");
            error.statusCode = 400;
            throw error
        }

        if (appointment.date < startOfToday()) {
            const error = new Error("This appointment is in the past. Please choose another time.");
            error.statusCode = 400;
            throw error
        }

        // one unfulfilled (upcoming) appointment per patient
        const activeBookings = await Booking.find({ user_id: userId, status: "confirmed" }).populate("appointment_id");
        const upcoming = activeBookings.find((b) => b.appointment_id && b.appointment_id.date >= startOfToday());
        if (upcoming) {
            const who = source === "Manual" ? "This patient already has" : "You already have";
            const error = new Error(who + " an upcoming appointment on " + formatDay(upcoming.appointment_id.date) + " at " + upcoming.appointment_id.starttime + ". Cancel it first to book another time.");
            error.statusCode = 400;
            throw error
        }

       
        const newBooking = await Booking.create({
            user_id: userId,
            appointment_id: appointmentId,
            status: "confirmed",
            source
        });

        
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
        
        let user = await User.findOne({ phone });

        // if not, create one for them with a temporary (hashed) password
        if (!user) {
            const tempPassword = "Temp@" + Math.random().toString(36).slice(2, 10);
            const hashedPass = await bcrypt.hash(tempPassword, 12);
            user = await User.create({ name, phone, password: hashedPass });
        }

        return await insertBooking(appointmentId, user._id, "Manual");
    } catch (err) {
        throw err;
    }
}


const getAllBookings = async () => {
    try {
        const bookings = await Booking.find({ status: { $in: ["confirmed", "fulfilled"] } })
            .populate("user_id", "name phone")
            .populate("appointment_id");
        return bookings;
    } catch (err) {
        throw err;
    }
}


const getUserBookings = async (userId) => {
    try {
        const bookings = await Booking.find({ user_id: userId, status: { $in: ["confirmed", "fulfilled"] } })
            .populate("user_id", "name phone")
            .populate("appointment_id");
        return bookings;
    } catch (err) {
        throw err;
    }
}

// currentUser = { id, role } from the token
const cancelBooking = async (bookingId, currentUser) => {
    try {
        const booking = await Booking.findById(bookingId);

        if (!booking) {
            const error = new Error("Booking not found");
            error.statusCode = 404;
            throw error
        }

        // only the owner of the booking or the admin can cancel it
        if (booking.user_id.toString() !== currentUser.id && currentUser.role !== "admin") {
            const error = new Error("You can only cancel your own bookings");
            error.statusCode = 403;
            throw error
        }

        if (booking.status === "cancelled") {
            const error = new Error("This booking is already cancelled");
            error.statusCode = 400;
            throw error
        }

        if (booking.status === "fulfilled") {
            const error = new Error("This visit already happened, it can't be cancelled");
            error.statusCode = 400;
            throw error
        }

      
        booking.status = "cancelled";
        await booking.save();

        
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

// admin marks the visit as done (the patient came)
const fulfillBooking = async (bookingId) => {
    try {
        const booking = await Booking.findById(bookingId);

        if (!booking) {
            const error = new Error("Booking not found");
            error.statusCode = 404;
            throw error
        }

        if (booking.status !== "confirmed") {
            const error = new Error("Only a confirmed booking can be marked as done");
            error.statusCode = 400;
            throw error
        }

        booking.status = "fulfilled";
        await booking.save();

        return {
            id: booking._id
        }
    } catch (err) {
        throw err;
    }
}

module.exports = { insertBooking, insertManualBooking, getAllBookings, getUserBookings, cancelBooking, fulfillBooking }
