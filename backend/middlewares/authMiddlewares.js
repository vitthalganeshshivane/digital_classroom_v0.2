const jwt = require("jsonwebtoken");
const HOD = require("../models/HOD");
const Teacher = require("../models/Teacher");
const Student = require("../models/Student");
require("dotenv").config();

const MODEL_BY_TYPE = {
  hod: HOD,
  teacher: Teacher,
  student: Student,
};

const authenticate = async (req, res, next) => {
  const token =
    req.cookies?.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Unauthorized - No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    let user = null;
    let resolvedType = decoded.userType;

    if (resolvedType && MODEL_BY_TYPE[resolvedType]) {
      const doc = await MODEL_BY_TYPE[resolvedType]
        .findById(decoded.id)
        .select("-password");
      if (doc) user = doc.toObject();
    } else {
      for (const [type, Model] of Object.entries(MODEL_BY_TYPE)) {
        const doc = await Model.findById(decoded.id).select("-password");
        if (doc) {
          user = doc.toObject();
          resolvedType = type;
          break;
        }
      }
    }

    if (!user) {
      return res.status(401).json({ message: "User not found, invalid token" });
    }

    user.userType = resolvedType;
    user.id = user._id.toString();
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized - Invalid token" });
  }
};

const verifyHOD = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (req.user.userType !== "hod") {
    return res.status(403).json({ message: "Forbidden: Only HODs allowed" });
  }
  next();
};

const verifyTeacher = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (req.user.userType !== "teacher") {
    return res.status(403).json({
      message: "Access denied. Only teachers can perform this action.",
    });
  }
  if (!req.user.isVerified) {
    return res
      .status(403)
      .json({ message: "Account pending HOD verification" });
  }
  req.teacher = req.user;
  next();
};

const verifyStudent = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (req.user.userType !== "student") {
    return res
      .status(403)
      .json({ message: "Forbidden: Only students allowed" });
  }
  if (!req.user.isVerified) {
    return res
      .status(403)
      .json({ message: "Account pending HOD verification" });
  }
  next();
};

module.exports = { authenticate, verifyHOD, verifyTeacher, verifyStudent };
