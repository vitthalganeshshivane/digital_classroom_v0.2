const express = require("express");
const {
  createMeeting,
  joinMeeting,
  getMeetingById,
  endMeeting,
} = require("../controllers/meetingController");
const {
  authenticate,
  verifyTeacher,
  verifyStudent,
} = require("../middlewares/authMiddlewares");

module.exports = (io) => {
  const router = express.Router();

  router.post("/create", authenticate, verifyTeacher, (req, res) =>
    createMeeting(req, res, io)
  );
  router.post("/join", authenticate, verifyStudent, (req, res) =>
    joinMeeting(req, res, io)
  );
  router.get("/:meetingId", authenticate, getMeetingById);
  router.put("/:meetingId/end", authenticate, verifyTeacher, (req, res) =>
    endMeeting(req, res, io)
  );

  return router;
};
