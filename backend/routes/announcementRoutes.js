const express = require("express");
const {
  createAnnouncement,
  getAnnouncements,
  deleteAnnouncement,
  getAnnouncementById,
  getStudentsbySubjectId,
} = require("../controllers/announcementController");
const { upload } = require("../middlewares/multer");
const { authenticate, verifyTeacher } = require("../middlewares/authMiddlewares");

const router = express.Router();

router.post("/:subjectId", authenticate, verifyTeacher, upload, createAnnouncement);
router.get("/:subjectId", authenticate, getAnnouncements);
router.get("/single/:announcementId", authenticate, getAnnouncementById);
router.get("/joined-students/:subjectId", authenticate, getStudentsbySubjectId);
router.delete("/:announcementId", authenticate, verifyTeacher, deleteAnnouncement);

module.exports = router;
