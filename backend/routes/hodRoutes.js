const express = require("express");
const { authenticate, verifyHOD } = require("../middlewares/authMiddlewares");
const {
  getHODProfile,
  getApprovedTeachers,
  getPendingTeachers,
  approveTeacher,
  rejectTeacher,
  getPendingStudents,
  approveStudent,
  getAcademicRecords,
} = require("../controllers/hodController");

const router = express.Router();

router.get("/profile", authenticate, verifyHOD, getHODProfile);
router.get("/teachers/approved", authenticate, verifyHOD, getApprovedTeachers);
router.get("/teachers/pending", authenticate, verifyHOD, getPendingTeachers);
router.put("/teachers/approve/:teacherId", authenticate, verifyHOD, approveTeacher);
router.delete("/teachers/reject/:teacherId", authenticate, verifyHOD, rejectTeacher);
router.get("/students/pending", authenticate, verifyHOD, getPendingStudents);
router.put("/students/approve/:studentId", authenticate, verifyHOD, approveStudent);
router.get("/records", authenticate, verifyHOD, getAcademicRecords);

module.exports = router;
