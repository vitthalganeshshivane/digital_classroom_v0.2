const mongoose = require("mongoose");
const Comment = require("../models/Comment");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const HOD = require("../models/HOD");

exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const { _id: userId, userType: userRole } = req.user;
    const { announcementId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(announcementId)) {
      return res.status(400).json({ message: "Invalid announcementId" });
    }

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ message: "Comment text cannot be empty" });
    }

    const newComment = new Comment({
      announcementId,
      userId,
      userRole,
      text: text.trim(),
    });

    await newComment.save();

    const populated = {
      ...newComment.toObject(),
      user: { name: req.user.name, role: userRole },
    };

    res.status(201).json({
      message: "Comment added successfully",
      newComment: populated,
    });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getCommentsByAnnouncement = async (req, res) => {
  try {
    const { announcementId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(announcementId)) {
      return res.status(400).json({ message: "Invalid announcementId" });
    }

    const comments = await Comment.find({ announcementId })
      .sort({ timestamp: 1 })
      .lean();

    const userIds = comments.map((c) => c.userId);
    const [students, teachers, hods] = await Promise.all([
      Student.find({ _id: { $in: userIds } }).select("name"),
      Teacher.find({ _id: { $in: userIds } }).select("name"),
      HOD.find({ _id: { $in: userIds } }).select("name"),
    ]);

    const userMap = {};
    students.forEach(
      (s) => (userMap[s._id.toString()] = { name: s.name, role: "student" })
    );
    teachers.forEach(
      (t) => (userMap[t._id.toString()] = { name: t.name, role: "teacher" })
    );
    hods.forEach(
      (h) => (userMap[h._id.toString()] = { name: h.name, role: "hod" })
    );

    const populatedComments = comments.map((comment) => ({
      ...comment,
      user: userMap[comment.userId.toString()] || {
        name: "Unknown",
        role: comment.userRole || "unknown",
      },
    }));

    res.status(200).json(populatedComments);
  } catch (error) {
    console.error("Error fetching comments:", error);
    res.status(500).json({ message: "Server error while fetching comments" });
  }
};
