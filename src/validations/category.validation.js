const Joi = require("joi");

const categoryJoiSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      "string.base": "Category name must be a string",
      "string.empty": "Category name is required",
      "string.min": "Category name must be at least 2 characters",
      "string.max": "Category name cannot exceed 50 characters",
      "any.required": "Category name is required",
    }),

  type: Joi.string()
    .valid("income", "expense")
    .required()
    .messages({
      "any.only": "Type must be either 'income' or 'expense'",
      "any.required": "Category type is required",
    }),
});

module.exports = { categoryJoiSchema };
