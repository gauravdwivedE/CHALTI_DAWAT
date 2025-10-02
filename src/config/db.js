const mongoose = require('mongoose')

async function connectDB() {
    try {
        await mongoose.connect(process.env.DB_URI)
        console.log("Connected to the database");
        
    } catch (err) {
        console.log(err.message);   
    }
}

module.exports = connectDB