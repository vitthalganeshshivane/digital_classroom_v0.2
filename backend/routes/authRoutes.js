const express = require("express");
const {
  sendOTP,
  verifyOTP,
  signup,
  login,
  logout,
} = require("../controllers/authController");
const {
  otpValidation,
  verifyOTPValidation,
  signupValidation,
  loginValidation,
  validate,
} = require("../middlewares/validators/authValidation");

const router = express.Router();

router.post("/send-otp", validate(otpValidation), sendOTP);
router.post("/verify-otp", validate(verifyOTPValidation), verifyOTP);
router.post("/signup", validate(signupValidation), signup);
router.post("/login", validate(loginValidation), login);
router.post("/logout", logout);

module.exports = router;
