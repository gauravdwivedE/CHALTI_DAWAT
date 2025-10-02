const userModel = require('../models/user.model')
const bcrypt = require('bcrypt');
const { userJoiSchema, loginJoiSchema } = require('../validations/user.validation')
const generateToken = require('../utils/generateToken');
const transactionModel = require('../models/transaction.model');

module.exports.register = async (req, res) => {
  try {
    const { name, phone, password } = req.body || {}
    const { error } = userJoiSchema.validate({ name, phone, password })

    if(error){
       return res.status(400).json({
            success: false,
            error: error.message })
    }

    let user = await userModel.findOne({ phone })
    if (user) {
      return res.status(409).json({
        success: false,
        message: "Phone already registered"})
    }

    const salt = await bcrypt.genSalt(13)
    const hashedPassword = await bcrypt.hash(password, salt)

    user = (await userModel.create({ name, phone, password: hashedPassword }))
    const { password:_, ...userWithoutPassword } = user.toObject()
    const payload = { id: user._id }
    const token = generateToken(payload)

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        user: userWithoutPassword,
        token
    })
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
}

module.exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body || {};

    const { error } = loginJoiSchema.validate({ phone, password });
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    const user = await userModel.findOne({ phone });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid phone or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid phone or password",
      });
    }

    const { password:_, ...userWithoutPassword } = user.toObject()
    const payload = { id: user._id }
    const token = generateToken(payload)

     res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: userWithoutPassword,
    })
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
}

module.exports.getProfile = async (req, res) => {
  try {
    const user = req.user;

    const totals = await transactionModel.aggregate([
    {
      $group: {
        _id: "$type",
        totalAmount: { $sum: "$amount" }
      }
    }
  ]);

  let incomeTotal = 0;
  let expenseTotal = 0;

  totals.forEach(t => {
    if (t._id === "income") incomeTotal = t.totalAmount;
    if (t._id === "expense") expenseTotal = t.totalAmount;
  });


    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      user,
      incomeTotal,
      expenseTotal
    });
  } catch (err) {
    console.error("Get profile error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}



