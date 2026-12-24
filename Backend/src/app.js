const express = require('express');
const cookieParser = require("cookie-parser")


const app = express(); // initiate server -> create serevre instance
 

app.use(express.json()); // use middleware to parse incoming JSON requests
app.use(cookieParser())

/* require all the routes here */
const authRouter = require("./routes/auth.routes")

/* using all the routes here */
app.use("/api/auth", authRouter) // use the authRouter for routes starting with /api/auth

module.exports = app;