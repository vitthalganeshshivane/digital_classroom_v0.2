const crypto = require("crypto");
const mongoose = require("mongoose");
const Subject = require("../models/subjectModel");
const Teacher = require("../models/Teacher");
const Student = require("../models/Student");
const Announcement = require("../models/Announcement");
const Comment = require("../models/Comment");
const cloudinary = require("../config/cloudinary");

const generateUniqueJoinCode = async () => {
  for (let i = 0; i < 5; i++) {
    const code = crypto.randomBytes(3).toString("hex").toUpperCase();
    const exists = await Subject.exists({ joinCode: code });
    if (!exists) return code;
  }
  return crypto.randomBytes(4).toString("hex").toUpperCase();
};

const extractCloudinaryPublicId = (url) => {
  if (!url) return null;
  try {
    const parts = url.split("/upload/");
    if (parts.length < 2) return null;
    const withoutVersion = parts[1].replace(/^v\d+\//, "");
    return withoutVersion.replace(/\.[^/.]+$/, "");
  } catch {
    return null;
  }
};

const createSubject = async (req, res) => {
  try {
    const { name, className, sem, department, description } = req.body;
    const teacherId = req.user._id;

    if (!name || !className || !sem || !department || !description) {
      return res
        .status(400)
        .json({ message: "All subject fields are required." });
    }

    const joinCode = await generateUniqueJoinCode();

    const newSubject = new Subject({
      name,
      className,
      sem,
      department,
      description,
      joinCode,
      createdBy: teacherId,
    });

    await newSubject.save();
    await Teacher.findByIdAndUpdate(teacherId, {
      $addToSet: { subjects: newSubject._id },
    });

    res
      .status(201)
      .json({ message: "Subject created successfully!", subject: newSubject });
  } catch (error) {
    res.status(500).json({ message: "Error creating subject", error: error.message });
  }
};

const getSubjects = async (req, res) => {
  try {
    const teacherId = req.query.teacherId || req.user._id;

    if (!mongoose.Types.ObjectId.isValid(teacherId)) {
      return res.status(400).json({ message: "Invalid teacherId" });
    }

    const subjects = await Subject.find({ createdBy: teacherId })
      .populate("createdBy", "name email userType")
      .sort({ createdAt: -1 });

    const formattedSubjects = subjects.map((subject) => ({
      _id: subject._id,
      name: subject.name,
      sem: subject.sem,
      semester: subject.sem,
      department: subject.department,
      className: subject.className,
      description: subject.description,
      joinCode: subject.joinCode,
      studentsCount: subject.students?.length || 0,
      createdBy: subject.createdBy,
      teacherName: subject.createdBy ? subject.createdBy.name : "Unknown",
      userType: subject.createdBy ? subject.createdBy.userType : "Unknown",
    }));

    res.status(200).json(formattedSubjects);
  } catch (error) {
    console.error("Error fetching subjects:", error);
    res
      .status(500)
      .json({ message: "Error fetching subjects", error: error.message });
  }
};

const getSubjectById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid subject ID" });
    }

    const subject = await Subject.findById(req.params.id).populate(
      "createdBy",
      "name email userType"
    );
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    res.status(200).json(subject);
  } catch (error) {
    res.status(500).json({ message: "Error fetching subject", error: error.message });
  }
};

const deleteSubject = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid subject ID" });
    }

    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    if (subject.createdBy.toString() !== req.teacher._id.toString()) {
      return res.status(403).json({
        message: "Access denied. You can only delete subjects you created.",
      });
    }

    // Cascade delete announcements, comments, and Cloudinary files
    const announcements = await Announcement.find({ subjectId: subject._id });
    const announcementIds = announcements.map((a) => a._id);

    for (const announcement of announcements) {
      const publicId = extractCloudinaryPublicId(announcement.attachments);
      if (publicId) {
        await cloudinary.uploader.destroy(publicId).catch(() => {});
      }
    }

    await Promise.all([
      Comment.deleteMany({ announcementId: { $in: announcementIds } }),
      Announcement.deleteMany({ subjectId: subject._id }),
      Student.updateMany(
        { subjects: subject._id },
        { $pull: { subjects: subject._id } }
      ),
      Teacher.findByIdAndUpdate(req.teacher._id, {
        $pull: { subjects: subject._id },
      }),
      subject.deleteOne(),
    ]);

    res.status(200).json({ message: "Subject deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting subject", error: error.message });
  }
};

module.exports = { createSubject, getSubjects, getSubjectById, deleteSubject };
