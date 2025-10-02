const categoryModel = require("../models/category.model");
const { categoryJoiSchema } = require("../validations/category.validation"); // if using Joi

module.exports.createCategory = async (req, res) => {
  try {
    const userId = req.user._id
    const { name, type } = req.body || {}

    const { error } = categoryJoiSchema.validate({ name, type });
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    let category = await categoryModel.findOne({ name, type, user: userId });
    if (category) {
      return res.status(409).json({
        success: false,
        message: "Category already exists",
      });
    }

     category = await categoryModel.create({ name, type, user: userId });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
}

module.exports.getIncomeCategories = async (req, res) => {
  try {
    const userId = req.user._id; // replace with req.user._id

    const incomeCategories = await categoryModel
      .find({ user: userId, type: "income" })
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: incomeCategories.length,
      categories: incomeCategories,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
}

module.exports.getExpenseCategories = async (req, res) => {
  try {
    const userId = req.user._id; 

    const expenseCategories = await categoryModel
      .find({ user: userId, type: "expense" })
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: expenseCategories.length,
      categories: expenseCategories,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
}

