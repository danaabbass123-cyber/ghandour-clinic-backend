const Booking = require("../models/Booking");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const bcrypt = require("bcrypt");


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
        const bookings = await Booking.find({ status: "confirmed" })
            .populate("user_id", "name phone")
            .populate("appointment_id");
        return bookings;
    } catch (err) {
        throw err;
    }
}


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

module.exports = { insertBooking, insertManualBooking, getAllBookings, getUserBookings, cancelBooking }
