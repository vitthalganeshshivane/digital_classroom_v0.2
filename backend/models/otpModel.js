const mongoose = require("mongoose");

const otpSchema = mongoose.Schema({
  email: { type: String, required: true },
  otp: { type: String, required: true },
  verified: { type: Boolean, default: false },
  expireAt: { type: Date, required: true, expires: 600 },
});

module.exports = mongoose.model("OTP", otpSchema);
