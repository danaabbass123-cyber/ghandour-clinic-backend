require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require("cors");
const cookieParser = require('cookie-parser');

if (!process.env.JWT_SECRET) {
    console.log("JWT_SECRET is missing: create a .env file (see .env.example)");
    process.exit(1);
}

const app = express();
app.use(express.json());
app.use(cookieParser());

// Allow requests from frontend
app.use(cors({
  origin: "http://localhost:5173",  // your frontend URL
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "QUERY"], // allowed methods
  credentials: true
}));

// connect to the database
mongoose.connect("mongodb://localhost:27017/ghandour-clinic")
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.log("MongoDB connection error: ", err.message));

const userRoute = require("./routes/userRoute");
app.use('/api/users', userRoute);

const bookingRoute = require("./routes/bookingRoute");
app.use('/api/bookings', bookingRoute);

const appointmentRoute = require("./routes/appointmentRoute");
app.use('/api/appointments', appointmentRoute);

// any error that was not handled: answer with JSON, not an HTML page
app.use((err, req, res, next) => {
    // the request body is not valid JSON
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ success: false, message: "Invalid JSON in the request" });
    }
    console.log("Unhandled error: ", err.message);
    res.status(500).json({ success: false, message: "Server error" });
});

const PORT = 3000;
app.listen(PORT, ()=>{
    console.log("Server is running on port ",PORT)
})
