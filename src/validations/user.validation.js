const Joi = require("joi");

const userJoiSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
 phone: Joi.string()
  .pattern(/^\d{10}$/)  // Exactly 10 digits
  .required()
  .messages({
    "string.empty": "Phone number is required",
    "string.pattern.base": "Phone number must be exactly 10 digits",
  }),
  password: Joi.string().min(6).max(128).required(),
})

const loginJoiSchema = Joi.object({
 phone: Joi.string()
  .pattern(/^\d{10}$/)  // Exactly 10 digits
  .required()
  .messages({
    "string.empty": "Phone number is required",
    "string.pattern.base": "Phone number must be exactly 10 digits",
  }),
  password: Joi.string().min(6).max(128).required(),
})

module.exports = { 
   userJoiSchema,
   loginJoiSchema 
}
