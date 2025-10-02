const express = require("express");
const app = express();
const corse = require('cors')
const morgan = require('morgan')
const cookieParser = require("cookie-parser");


const userRoutes = require('./routes/user.routes')
const transactionRoutes = require('./routes/transaction.routes')
const categoryRoutes = require('./routes/category.routes')

app.use(morgan('dev'))
app.use(corse())
app.use(express.json());
app.use(cookieParser());

app.use('/users', userRoutes)
app.use('/transactions', transactionRoutes)
app.use('/categories', categoryRoutes)

app.get('/', (req, res) => res.send("Hello from app.js"));

module.exports = app;


