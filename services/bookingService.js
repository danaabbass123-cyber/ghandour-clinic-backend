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

// "14:05" (the clinic's time now)
const timeNow = () => {
    const now = new Date();
    return String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
}

// a slot is in the past if its day is before today, or it is today and its time has started
const isPast = (appointment) => {
    const today = startOfToday().getTime();
    const day = appointment.date.getTime();
    return day < today || (day === today && appointment.starttime <= timeNow());
}

const insertBooking = async (appointmentId, userId, source = "Online") => {
    // lock this patient for a few seconds: two bookings sent at the same moment
    // (e.g. a double click) can't both pass the "one upcoming appointment" check
    const locked = await User.findOneAndUpdate(
        { _id: userId, $or: [{ bookingLockUntil: null }, { bookingLockUntil: { $lt: new Date() } }] },
        { bookingLockUntil: new Date(Date.now() + 10000) }
    );
    if (!locked) {
        const exists = await User.exists({ _id: userId });
        const error = new Error(exists ? "Another booking is already being saved. Please try again." : "User not found");
        error.statusCode = exists ? 409 : 404;
        throw error
    }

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

        if (isPast(appointment)) {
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

        // take the slot in ONE step: only one request can switch isBooked from false to true,
        // so two patients booking the same slot at the same moment can't both get it
        const claimed = await Appointment.findOneAndUpdate({ _id: appointmentId, isBooked: false }, { isBooked: true });
        if (!claimed) {
            const error = new Error("This appointment is already booked. Please choose another time.");
            error.statusCode = 400;
            throw error
        }

        let newBooking;
        try {
            newBooking = await Booking.create({
                user_id: userId,
                appointment_id: appointmentId,
                status: "confirmed",
                source
            });
        } catch (err) {
            // saving failed: give the slot back
            await Appointment.findByIdAndUpdate(appointmentId, { isBooked: false });
            throw err;
        }

        return {
            id: newBooking._id
        }

    } finally {
        // unlock the patient
        await User.findByIdAndUpdate(userId, { bookingLockUntil: null });
    }
}

// admin books for a patient who called or walked in
const insertManualBooking = async (appointmentId, name, phone) => {
    // does this patient already have an account?
    let user = await User.findOne({ phone });
    let isNewUser = false;

    // if not, create one for them with a temporary (hashed) password.
    // createdByAdmin: the patient can later sign up with this phone and choose their own password
    if (!user) {
        const tempPassword = "Temp@" + Math.random().toString(36).slice(2, 10);
        const hashedPass = await bcrypt.hash(tempPassword, 12);
        try {
            user = await User.create({ name, phone, password: hashedPass, createdByAdmin: true });
            isNewUser = true;
        } catch (err) {
            // the same phone was saved a moment ago by another request
            if (err.code === 11000) {
                user = await User.findOne({ phone });
            } else {
                throw err;
            }
        }
    }

    try {
        return await insertBooking(appointmentId, user._id, "Manual");
    } catch (err) {
        // the booking failed: don't keep an empty account we just created
        if (isNewUser) {
            await User.findByIdAndDelete(user._id);
        }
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

        // change the status in one step (only if it is still confirmed)
        const updated = await Booking.findOneAndUpdate({ _id: bookingId, status: "confirmed" }, { status: "cancelled" });
        if (!updated) {
            const error = new Error("This booking was already changed. Please refresh.");
            error.statusCode = 400;
            throw error
        }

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

// admin marks the visit as done (the patient came)
const fulfillBooking = async (bookingId) => {
    try {
        const booking = await Booking.findById(bookingId).populate("appointment_id");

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

        // a visit can only be done on its day or after it
        if (booking.appointment_id && booking.appointment_id.date > startOfToday()) {
            const error = new Error("This visit is in the future. It can be marked as done on its day.");
            error.statusCode = 400;
            throw error
        }

        // change the status in one step (only if it is still confirmed)
        const updated = await Booking.findOneAndUpdate({ _id: bookingId, status: "confirmed" }, { status: "fulfilled" });
        if (!updated) {
            const error = new Error("This booking was already changed. Please refresh.");
            error.statusCode = 400;
            throw error
        }

        return {
            id: booking._id
        }
    } catch (err) {
        throw err;
    }
}

module.exports = { insertBooking, insertManualBooking, getAllBookings, getUserBookings, cancelBooking, fulfillBooking }
