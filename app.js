const express = require('express'); 
const app = express(); 
app.use(express.json());

const userRoute = require("./routes/userRoute");
app.use('/api/users', userRoute);

const PORT = 3000;
app.listen(PORT, ()=>{
    console.log("Server is running on port ",PORT)
})
