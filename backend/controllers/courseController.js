const Course = require("../models/Course");
const auditService = require("../services/auditService");
exports.createCourse = async (req, res) => {
  try {
    const course = new Course(req.body);
    await course.save();
    await auditService.log("create_course", req.user && req.user._id, {
      course: course._id,
    });
    res.status(201).json(course);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getCourses = async (req, res) => {
  try {
    const courses = await Course.find().populate("subjects");
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate("subjects");
    if (!course) return res.status(404).json({ error: "Not found" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (course)
      await auditService.log("update_course", req.user && req.user._id, {
        course: course._id,
      });
    if (!course) return res.status(404).json({ error: "Not found" });
    res.json(course);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (course)
      await auditService.log("delete_course", req.user && req.user._id, {
        course: course._id,
      });
    if (!course) return res.status(404).json({ error: "Not found" });
    res.json({ message: "deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
