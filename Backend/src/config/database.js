const mongoose = require("mongoose")


async function connectToDB() {
    try {
       await mongoose.connect(process.env.MONGO_URI)

       console.log("Connected to MongoDB")
    } catch (err) {
        console.log(err)
        process.exit(1) // Exit the process with an error code
    } 
}

module.exports = connectToDB