const Joi = require("joi");

const otpValidation = Joi.object({
  email: Joi.string().email().required(),
});

const verifyOTPValidation = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).pattern(/^\d+$/).required(),
});

const signupValidation = Joi.object({
  name: Joi.string().trim().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  userType: Joi.string().valid("student", "teacher", "hod").required(),
  department: Joi.string().valid("CSE", "IT", "MECH", "CIVIL", "ECE").required(),
  gender: Joi.string().valid("Male", "Female", "Other").required(),
  studentClass: Joi.string().when("userType", {
    is: "student",
    then: Joi.valid("1st Year", "2nd Year", "3rd Year", "4th Year").required(),
    otherwise: Joi.optional().allow("", null),
  }),
  mobileNumber: Joi.string().when("userType", {
    is: "student",
    then: Joi.string().pattern(/^\d{10}$/).required().messages({
      "string.pattern.base": "Mobile number must be a 10-digit number",
    }),
    otherwise: Joi.optional().allow("", null),
  }),
});

const loginValidation = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    return res.status(400).json({
      message: error.details.map((d) => d.message).join(", "),
    });
  }
  req.body = value;
  next();
};

module.exports = {
  otpValidation,
  signupValidation,
  loginValidation,
  verifyOTPValidation,
  validate,
};
