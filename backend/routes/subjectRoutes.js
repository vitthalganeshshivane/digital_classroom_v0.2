const express = require("express");
const {
  createSubject,
  getSubjects,
  getSubjectById,
  deleteSubject,
} = require("../controllers/subjectController");
const { authenticate, verifyTeacher } = require("../middlewares/authMiddlewares");

const router = express.Router();

router.post("/", authenticate, verifyTeacher, createSubject);
router.get("/", authenticate, getSubjects);
router.get("/:id", authenticate, getSubjectById);
router.delete("/:id", authenticate, verifyTeacher, deleteSubject);

module.exports = router;
