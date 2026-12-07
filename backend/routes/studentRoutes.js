const express = require("express");
const { authenticate, verifyStudent } = require("../middlewares/authMiddlewares");
const {
  getStudentInfo,
  joinSubject,
  getSubjects,
} = require("../controllers/studentController");

const router = express.Router();

router.get("/me", authenticate, verifyStudent, getStudentInfo);
router.post("/join-subject", authenticate, verifyStudent, joinSubject);
router.get("/joined-subjects", authenticate, verifyStudent, getSubjects);

module.exports = router;
