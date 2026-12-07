const crypto = require("crypto");
const Meeting = require("../models/Meeting.js");

exports.createMeeting = async (req, res, io) => {
  try {
    const title = req.body.title?.trim() || "Live Classroom Session";
    const teacherId = req.user._id;

    const meetingId = crypto.randomUUID();
    const meetingCode = crypto.randomBytes(3).toString("hex").toUpperCase();

    const meeting = new Meeting({
      meetingId,
      meetingCode,
      title,
      createdBy: teacherId,
      participants: [],
      startTime: new Date(),
    });

    await meeting.save();

    io.emit("meeting-created", { meetingId, meetingCode, teacherId });

    res.status(201).json({
      message: "Meeting created successfully",
      meetingId,
      meetingCode,
      meeting,
    });
  } catch (error) {
    console.error("Error in createMeeting:", error);
    res.status(500).json({
      message: "Error creating meeting",
      error: error.message,
    });
  }
};

exports.joinMeeting = async (req, res, io) => {
  try {
    const rawCode = req.body.meetingId || req.body.meetingCode;
    const studentId = req.user._id;

    if (!rawCode || typeof rawCode !== "string" || !rawCode.trim()) {
      return res
        .status(400)
        .json({ message: "Meeting ID or code is required" });
    }

    const code = rawCode.trim();
    const existing = await Meeting.findOne({
      $or: [{ meetingId: code }, { meetingCode: code.toUpperCase() }],
    });

    if (!existing) {
      return res.status(404).json({ message: "Meeting not found" });
    }
    if (existing.endTime) {
      return res.status(400).json({ message: "This meeting has already ended" });
    }

    const meeting = await Meeting.findOneAndUpdate(
      { _id: existing._id },
      { $addToSet: { participants: studentId } },
      { new: true }
    )
      .populate("createdBy", "name email")
      .populate("participants", "name email");

    io.to(meeting.meetingId).emit("student-joined", {
      meetingId: meeting.meetingId,
      studentId,
      studentName: req.user.name,
    });

    res.status(200).json({
      message: "Joined meeting successfully",
      meetingId: meeting.meetingId,
      meeting,
    });
  } catch (error) {
    console.error("Error in joinMeeting:", error);
    res.status(500).json({ message: "Error joining meeting", error: error.message });
  }
};

exports.getMeetingById = async (req, res) => {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findOne({
      $or: [
        { meetingId },
        { meetingCode: meetingId.toUpperCase() },
      ],
    })
      .populate("createdBy", "name email")
      .populate("participants", "name email");

    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }

    res.status(200).json(meeting);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching meeting details",
      error: error.message,
    });
  }
};

exports.endMeeting = async (req, res, io) => {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findOne({ meetingId });
    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }

    if (meeting.createdBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Only the meeting host can end this meeting" });
    }

    meeting.endTime = new Date();
    await meeting.save();

    io.to(meeting.meetingId).emit("meeting-ended", {
      meetingId: meeting.meetingId,
    });

    res.status(200).json({ message: "Meeting ended successfully", meeting });
  } catch (error) {
    res.status(500).json({ message: "Error ending meeting", error: error.message });
  }
};
