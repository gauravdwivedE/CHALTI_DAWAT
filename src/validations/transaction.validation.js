const Joi = require("joi");

const createTransactionSchema = Joi.object({
  type: Joi.string()
    .valid("income", "expense")
    .required()
    .messages({
      "any.only": "Type must be either 'income' or 'expense'",
      "any.required": "Transaction type is required",
    }),

  amount: Joi.number()
    .min(1)
    .required()
    .messages({
      "number.base": "Amount must be a number",
      "number.min": "Amount cannot be less or equal to zero",
      "any.required": "Amount is required",
    }),

  category: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      "string.base": "Category must be a string",
      "string.empty": "Category is required",
      "string.min": "Category must be at least 2 characters",
      "string.max": "Category cannot exceed 50 characters",
    }),

  description: Joi.string()
    .max(255)
    .optional()
    .allow("")
    .messages({
      "string.max": "Description cannot exceed 255 characters",
    }),

  date: Joi.date()
    .required()
    .messages({
      "date.base": "Date must be a valid date",
    }),
})

module.exports = { createTransactionSchema };
