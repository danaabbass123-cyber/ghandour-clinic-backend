const express = require('express');
const mongoose = require('mongoose');
const cors = require("cors");
const app = express();
app.use(express.json());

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

const PORT = 3000;
app.listen(PORT, ()=>{
    console.log("Server is running on port ",PORT)
})
