const express = require('express');
const cookieParser = require("cookie-parser")
const cors = require("cors")

const app = express(); // initiate server -> create serevre instance
 

app.use(express.json()); // use middleware to parse incoming JSON requests
app.use(cookieParser())
app.use(cors({
    origin:[
        "http://localhost:5173",
        "https://ai-job-preparation-platform-1-0gkt.onrender.com"
    ],
    credentials:true
}))

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")  

/* using all the routes here */
app.use("/api/auth", authRouter) // use the authRouter for routes starting with /api/auth
app.use("/api/interview",interviewRouter)

module.exports = app;