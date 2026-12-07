const Student = require("../models/Student");
const Subject = require("../models/subjectModel");

const getStudentInfo = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id)
      .select("-password")
      .populate({
        path: "subjects",
        select: "name sem className department joinCode createdBy",
        populate: { path: "createdBy", select: "name email" },
      });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) {
    console.error("Error in getStudentInfo:", error);
    res.status(500).json({ error: error.message });
  }
};

const joinSubject = async (req, res) => {
  try {
    const { joinCode } = req.body;
    const studentId = req.user._id;

    if (!joinCode || typeof joinCode !== "string" || !joinCode.trim()) {
      return res.status(400).json({ message: "Join code is required" });
    }

    const normalizedCode = joinCode.trim().toUpperCase();
    const subject = await Subject.findOne({ joinCode: normalizedCode }).populate(
      "createdBy",
      "name email"
    );

    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    const alreadyJoined = subject.students.some(
      (id) => id.toString() === studentId.toString()
    );
    if (alreadyJoined) {
      return res
        .status(400)
        .json({ message: "You are already enrolled in this subject" });
    }

    await Promise.all([
      Subject.findByIdAndUpdate(subject._id, {
        $addToSet: { students: studentId },
      }),
      Student.findByIdAndUpdate(studentId, {
        $addToSet: { subjects: subject._id },
      }),
    ]);

    res
      .status(200)
      .json({ message: "Successfully joined the subject", subject });
  } catch (error) {
    console.error("Error adding subject:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ students: req.user._id })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });
    res.json(subjects);
  } catch (error) {
    console.error("Error in getSubjects:", error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getStudentInfo, getSubjects, joinSubject };
