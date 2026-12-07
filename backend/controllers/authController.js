require("dotenv").config();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const OTP = require("../models/otpModel");
const HOD = require("../models/HOD");
const Teacher = require("../models/Teacher");
const Student = require("../models/Student");
const sendEmailOTP = require("../utils/emailService");

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};

exports.sendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    const otp = crypto.randomInt(100000, 1000000).toString();

    const hashedOTP = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    await sendEmailOTP(email, otp);

    await OTP.deleteMany({ email });
    await OTP.create({
      email,
      otp: hashedOTP,
      verified: false,
      expireAt: new Date(Date.now() + 5 * 60000),
    });

    res.status(200).json({ message: "OTP sent successfully!" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to send OTP", error: error.message });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const storedOTP = await OTP.findOne({ email });

    if (!storedOTP) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    if (new Date(storedOTP.expireAt).getTime() < Date.now()) {
      await OTP.deleteOne({ _id: storedOTP._id });
      return res.status(400).json({ message: "OTP expired" });
    }

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: "Invalid OTP format" });
    }

    const hashedOTP = crypto
      .createHash("sha256")
      .update(otp.trim())
      .digest("hex");

    const storedOtpBuffer = Buffer.from(storedOTP.otp);
    const hashedOtpBuffer = Buffer.from(hashedOTP);

    if (
      storedOtpBuffer.length !== hashedOtpBuffer.length ||
      !crypto.timingSafeEqual(storedOtpBuffer, hashedOtpBuffer)
    ) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    storedOTP.verified = true;
    storedOTP.expireAt = new Date(Date.now() + 10 * 60000);
    await storedOTP.save();

    res.status(200).json({ message: "OTP verified successfully!" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

exports.signup = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      studentClass,
      userType,
      department,
      gender,
      mobileNumber,
    } = req.body;

    // Require prior OTP verification for this email
    const verifiedOTP = await OTP.findOne({ email, verified: true });
    if (
      !verifiedOTP ||
      new Date(verifiedOTP.expireAt).getTime() < Date.now()
    ) {
      return res
        .status(400)
        .json({ message: "Please verify your email with OTP before signing up" });
    }

    const [existingStudent, existingTeacher, existingHOD] = await Promise.all([
      Student.findOne({ email }),
      Teacher.findOne({ email }),
      HOD.findOne({ email }),
    ]);

    if (existingStudent || existingTeacher || existingHOD) {
      return res.status(400).json({ message: "User already exists" });
    }

    if (userType === "hod") {
      const departmentHOD = await HOD.findOne({ department });
      if (departmentHOD) {
        return res.status(403).json({
          message: `An HOD already exists for the ${department} department`,
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let newUser;
    if (userType === "student") {
      if (!mobileNumber) {
        return res
          .status(400)
          .json({ message: "Mobile number is required for students" });
      }
      newUser = await Student.create({
        name,
        email,
        password: hashedPassword,
        department,
        class: studentClass,
        userType,
        gender,
        mobileNumber,
      });
    } else if (userType === "teacher") {
      newUser = await Teacher.create({
        name,
        email,
        password: hashedPassword,
        department,
        userType,
        gender,
      });
    } else if (userType === "hod") {
      newUser = await HOD.create({
        name,
        email,
        password: hashedPassword,
        department,
        userType,
        gender,
      });
    }

    await OTP.deleteMany({ email });

    const isVerified = userType === "hod";
    let token = null;

    if (isVerified) {
      token = jwt.sign(
        { id: newUser._id, userType },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.cookie("token", token, {
        ...COOKIE_OPTIONS,
        maxAge: 24 * 60 * 60 * 1000,
      });
    }

    res.status(201).json({
      success: true,
      message: isVerified
        ? "Signup successful"
        : "Signup successful. Waiting for HOD approval.",
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        userType,
        department: newUser.department,
        gender: newUser.gender,
        isVerified,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const [student, teacher, hod] = await Promise.all([
      Student.findOne({ email }),
      Teacher.findOne({ email }),
      HOD.findOne({ email }),
    ]);

    const user = student || teacher || hod;
    const userType = student ? "student" : teacher ? "teacher" : "hod";

    if (!user) {
      return res
        .status(401)
        .json({ message: "User not found. Please Sign up before login" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (
      (userType === "student" || userType === "teacher") &&
      !user.isVerified
    ) {
      return res.status(403).json({
        status: "pending",
        message: "Waiting for HOD approval",
      });
    }

    const token = jwt.sign(
      { id: user._id, userType },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, {
      ...COOKIE_OPTIONS,
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "Login Successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        userType,
        department: user.department,
        isVerified: userType === "hod" ? true : user.isVerified,
        teacherId: userType === "teacher" ? user._id : null,
      },
      token,
    });
  } catch (error) {
    console.error("Login Error:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

exports.logout = (req, res) => {
  res.clearCookie("token", COOKIE_OPTIONS);
  res.status(200).json({ message: "Logout successful" });
};
