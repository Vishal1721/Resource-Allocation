const User = require("../models/User");
const Course = require("../models/Course");
const Faculty = require("../models/Faculty");

exports.getUsers = async (req, res) => {
  try {
    const query = {};

    if (req.query.role) {
      query.role = req.query.role;
    }

    const users = await User.find(query)
      .populate("faculty", "name department")
      .populate("course", "name semester")
      .sort({ role: 1, username: 1 });

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateStudentTimetableAccess = async (req, res) => {
  try {
    const { id } = req.params;
    const { canViewTimetable } = req.body;

    if (typeof canViewTimetable !== "boolean") {
      return res
        .status(400)
        .json({ error: "canViewTimetable must be a boolean" });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.role !== "student") {
      return res
        .status(400)
        .json({ error: "Timetable access can be updated only for students" });
    }

    if (canViewTimetable && !user.course) {
      return res.status(400).json({
        error:
          "Cannot enable timetable access: student has no course assigned.",
      });
    }

    user.canViewTimetable = canViewTimetable;
    await user.save();

    const updated = await User.findById(user._id)
      .populate("course", "name semester")
      .select("username role canViewTimetable course");

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateStudentCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({ error: "courseId is required" });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.role !== "student") {
      return res
        .status(400)
        .json({ error: "Course can be assigned only to students" });
    }

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: "Course not found" });

    user.course = course._id;
    await user.save();

    const updated = await User.findById(user._id)
      .populate("course", "name semester")
      .select("username role canViewTimetable course");

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateFacultyLink = async (req, res) => {
  try {
    const { id } = req.params;
    const { facultyId } = req.body;

    if (!facultyId) {
      return res.status(400).json({ error: "facultyId is required" });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.role !== "faculty") {
      return res
        .status(400)
        .json({ error: "Faculty link can be assigned only to faculty users" });
    }

    const faculty = await Faculty.findById(facultyId);
    if (!faculty) return res.status(404).json({ error: "Faculty not found" });

    user.faculty = faculty._id;
    await user.save();

    const updated = await User.findById(user._id)
      .populate("faculty", "name department")
      .populate("course", "name semester")
      .select("username role canViewTimetable faculty course");

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
