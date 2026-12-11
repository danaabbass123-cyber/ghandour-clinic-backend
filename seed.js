const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Appointment = require('./models/Appointment');
const User = require('./models/User');

const WEEKS = 8;


const schedule = [
    { day: "Monday", branch: "Nabatieh", times: ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00"] },
    { day: "Tuesday", branch: "Ghaziyeh", times: ["10:00", "11:00", "12:00", "13:00", "15:00", "16:00"] },
    { day: "Wednesday", branch: "Ghaziyeh", times: ["10:00", "11:00", "12:00", "13:00", "15:00", "16:00"] },
    { day: "Thursday", branch: "Ghaziyeh", times: ["10:00", "11:00", "12:00", "13:00", "15:00", "16:00"] },
    { day: "Friday", branch: "Nabatieh", times: ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00"] },
];

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const addOneHour = (time) => {
    const [hours, minutes] = time.split(":");
    return String(Number(hours) + 1).padStart(2, "0") + ":" + minutes;
}

const seed = async () => {
    await mongoose.connect("mongodb://localhost:27017/ghandour-clinic");
    console.log("Connected to MongoDB");

    // demo patient and admin (passwords are saved hashed)
    const demoUsers = [
        { name: "Ali Hassan", phone: "+96170123456", password: "Abc@1234", role: "patient" },
        { name: "Clinic Admin", phone: "+96170000000", password: "Admin@1234", role: "admin" },
    ];
    for (const u of demoUsers) {
        const hashedPass = await bcrypt.hash(u.password, 12);
        await User.findOneAndUpdate(
            { phone: u.phone },
            { name: u.name, password: hashedPass, role: u.role },
            { upsert: true }
        );
        console.log(u.role + " ready: " + u.phone + " / " + u.password);
    }

    const today = new Date();
    let added = 0;

    for (let i = 1; i <= WEEKS * 7; i++) {
        const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
        const workDay = schedule.find((s) => s.day === dayNames[day.getDay()]);
        if (!workDay) continue;

        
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
