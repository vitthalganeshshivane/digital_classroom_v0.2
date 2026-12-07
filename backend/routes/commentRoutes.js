const express = require("express");
const {
  addComment,
  getCommentsByAnnouncement,
} = require("../controllers/commentController");
const { authenticate } = require("../middlewares/authMiddlewares");

const router = express.Router();

router.post("/:announcementId", authenticate, addComment);
router.get("/:announcementId", authenticate, getCommentsByAnnouncement);

module.exports = router;
