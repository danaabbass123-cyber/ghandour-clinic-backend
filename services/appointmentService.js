const Appointment = require("../models/Appointment");

const getFilteredAppointments = async ({ branch, date, isBooked }) => {
    try {
        const filter = {};

        if (branch) {
            filter.branch = branch;
        }

        // all the appointments of one day (from 00:00 of that day until 00:00 of the next day)
        if (date) {
            const startOfDay = new Date(date);
            const endOfDay = new Date(date);
            endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

            filter.date = { $gte: startOfDay, $lt: endOfDay };
        }

        if (isBooked !== undefined) {
            filter.isBooked = isBooked;
        }

        // sorted by day, then by time
        const appointments = await Appointment.find(filter).sort({ date: 1, starttime: 1 });
        return appointments;
    } catch (err) {
        throw err;
    }
};

module.exports = { getFilteredAppointments }
