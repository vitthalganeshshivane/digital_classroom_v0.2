const mongoose = require("mongoose");
const Announcement = require("../models/Announcement");
const Comment = require("../models/Comment");
const Subject = require("../models/subjectModel");
const cloudinary = require("../config/cloudinary");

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

exports.createAnnouncement = async (req, res) => {
  try {
    const { title, content, link } = req.body;
    const { subjectId } = req.params;
    const teacherId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({ message: "Invalid subjectId" });
    }

    if (!title?.trim() || !content?.trim()) {
      return res
        .status(400)
        .json({ message: "Title and content are required" });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }
    if (subject.createdBy.toString() !== teacherId.toString()) {
      return res
        .status(403)
        .json({ message: "You can only post announcements to your own subjects" });
    }

    const fileUrl = req.file ? req.file.path : null;

    const announcement = new Announcement({
      title: title.trim(),
      content: content.trim(),
      attachments: fileUrl,
      link: link?.trim() || null,
      subjectId,
      teacherId,
      timestamp: new Date(),
    });
    await announcement.save();

    res
      .status(201)
      .json({ message: "Announcement created successfully", announcement });
  } catch (error) {
    console.error("Error occurred while creating announcement:", error);
    res.status(500).json({
      message: "Server error while creating announcement",
      error: error.message || "Unknown error",
    });
  }
};

exports.getAnnouncements = async (req, res) => {
  try {
    const { subjectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({ message: "Invalid subjectId" });
    }

    const announcements = await Announcement.find({ subjectId }).sort({
      timestamp: -1,
    });
    res.status(200).json(announcements);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Server error while fetching announcements" });
  }
};

exports.getAnnouncementById = async (req, res) => {
  try {
    const { announcementId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(announcementId)) {
      return res.status(400).json({ message: "Invalid announcementId" });
    }

    const announcement = await Announcement.findById(announcementId);
    if (!announcement) {
      return res.status(404).json({ message: "Announcement not found" });
    }

    res.json(announcement);
  } catch (error) {
    console.error("Error fetching announcement:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteAnnouncement = async (req, res) => {
  try {
    const { announcementId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(announcementId)) {
      return res.status(400).json({ message: "Invalid announcementId" });
    }

    const announcement = await Announcement.findById(announcementId);
    if (!announcement) {
      return res.status(404).json({ message: "Announcement not found" });
    }

    if (announcement.teacherId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized action" });
    }

    const publicId = extractCloudinaryPublicId(announcement.attachments);
    if (publicId) {
      await cloudinary.uploader.destroy(publicId).catch(() => {});
    }

    await Promise.all([
      Comment.deleteMany({ announcementId }),
      Announcement.findByIdAndDelete(announcementId),
    ]);

    res.status(200).json({ message: "Announcement deleted successfully" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Server error while deleting announcement" });
  }
};

exports.getStudentsbySubjectId = async (req, res) => {
  try {
    const { subjectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({ message: "Invalid subjectId" });
    }

    const subject = await Subject.findById(subjectId).populate(
      "students",
      "name email class"
    );

    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    res.status(200).json(subject.students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error while fetching students" });
  }
};
