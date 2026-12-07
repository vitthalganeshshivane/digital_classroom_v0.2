const mongoose = require("mongoose");
const Teacher = require("../models/Teacher");
const Student = require("../models/Student");
const HOD = require("../models/HOD");
const Subject = require("../models/subjectModel");

exports.getHODProfile = async (req, res) => {
  try {
    const hod = await HOD.findById(req.user._id).select("-password");
    if (!hod) {
      return res.status(404).json({ message: "HOD not found" });
    }
    res.json(hod);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

exports.getApprovedTeachers = async (req, res) => {
  try {
    const approvedTeachers = await Teacher.find({
      isVerified: true,
      department: req.user.department,
    }).select("name email department _id");
    res.json(approvedTeachers);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

exports.getPendingTeachers = async (req, res) => {
  try {
    const pendingTeachers = await Teacher.find({
      isVerified: false,
      department: req.user.department,
    }).select("-password");
    res.json(pendingTeachers);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

exports.approveTeacher = async (req, res) => {
  try {
    const { teacherId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(teacherId)) {
      return res.status(400).json({ message: "Invalid teacher ID" });
    }

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }
    if (teacher.department !== req.user.department) {
      return res
        .status(403)
        .json({ message: "Forbidden: Teacher belongs to another department" });
    }

    teacher.isVerified = true;
    await teacher.save();

    res.json({ message: "Teacher approved successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error approving teacher", error: error.message });
  }
};

exports.rejectTeacher = async (req, res) => {
  try {
    const { teacherId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(teacherId)) {
      return res.status(400).json({ message: "Invalid teacher ID" });
    }

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }
    if (teacher.department !== req.user.department) {
      return res
        .status(403)
        .json({ message: "Forbidden: Teacher belongs to another department" });
    }

    await teacher.deleteOne();
    res.status(200).json({ message: "Teacher rejected and removed" });
  } catch (error) {
    res.status(500).json({ message: "Error rejecting teacher", error: error.message });
  }
};

exports.getPendingStudents = async (req, res) => {
  try {
    const pendingStudents = await Student.find({
      isVerified: false,
      department: req.user.department,
    }).select("name email class department _id");
    res.json(pendingStudents);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

exports.approveStudent = async (req, res) => {
  try {
    const { studentId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: "Invalid student ID" });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    if (student.department !== req.user.department) {
      return res
        .status(403)
        .json({ message: "Forbidden: Student belongs to another department" });
    }

    student.isVerified = true;
    await student.save();

    res.json({ message: "Student approved successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error approving student", error: error.message });
  }
};

exports.getAcademicRecords = async (req, res) => {
  try {
    const { year } = req.query;
    const branch = req.user.department;

    if (!year) {
      return res.status(400).json({ message: "Year is required" });
    }

    const [students, subjects] = await Promise.all([
      Student.find({ class: year, department: branch }).select("-password"),
      Subject.find({ className: year, department: branch }).populate(
        "createdBy",
        "name email"
      ),
    ]);

    res.status(200).json({ students, subjects });
  } catch (error) {
    console.error("Error fetching academic records:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
