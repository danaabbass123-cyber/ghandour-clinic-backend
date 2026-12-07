// Fills the database with appointments for the next weeks, based on the clinic's weekly schedule.
// Run it with:  npm run seed
// Running it again is safe: it only adds the appointments that don't exist yet.

const mongoose = require('mongoose');
const Appointment = require('./models/Appointment');
const User = require('./models/User');

const WEEKS = 8;

// the clinic's weekly schedule (moved here from the frontend's data/schedule.js)
const schedule = [
    { day: "Monday", branch: "Nabatieh", times: ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00"] },
    { day: "Tuesday", branch: "Ghaziyeh", times: ["10:00", "11:00", "12:00", "13:00", "15:00", "16:00"] },
    { day: "Wednesday", branch: "Ghaziyeh", times: ["10:00", "11:00", "12:00", "13:00", "15:00", "16:00"] },
    { day: "Thursday", branch: "Ghaziyeh", times: ["10:00", "11:00", "12:00", "13:00", "15:00", "16:00"] },
    { day: "Friday", branch: "Nabatieh", times: ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00"] },
];

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// "10:00" -> "11:00" (every appointment is one hour)
const addOneHour = (time) => {
    const [hours, minutes] = time.split(":");
    return String(Number(hours) + 1).padStart(2, "0") + ":" + minutes;
}

const seed = async () => {
    await mongoose.connect("mongodb://localhost:27017/ghandour-clinic");
    console.log("Connected to MongoDB");

    // demo patient (the one shown on the sign in form)
    const demoUser = await User.findOne({ phone: "+96170123456" });
    if (!demoUser) {
        await User.create({ name: "Ali Hassan", phone: "+96170123456", password: "Abc@1234" });
        console.log("Demo user created: +96170123456 / Abc@1234");
    }

    const today = new Date();
    let added = 0;

    for (let i = 1; i <= WEEKS * 7; i++) {
        const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
        const workDay = schedule.find((s) => s.day === dayNames[day.getDay()]);
        if (!workDay) continue;

        // saved as midnight UTC of that day, e.g. 2026-12-08T00:00:00.000Z
        const date = new Date(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()));

        for (const starttime of workDay.times) {
            const exists = await Appointment.findOne({ date, branch: workDay.branch, starttime });
            if (exists) continue;

            await Appointment.create({
                date,
                starttime,
                endtime: addOneHour(starttime),
                branch: workDay.branch,
                isBooked: false
            });
            added++;
        }
    }

    console.log(added + " appointments added");
    await mongoose.disconnect();
}

seed().catch(async (err) => {
    console.log("Seed error: ", err.message);
    await mongoose.disconnect();
});
