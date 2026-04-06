const Faculty = require("../models/Faculty");
const auditService = require("../services/auditService");

exports.createFaculty = async (req, res) => {
  try {
    const faculty = new Faculty(req.body);
    await faculty.save();
    await auditService.log("create_faculty", req.user && req.user._id, {
      faculty: faculty._id,
    });
    res.status(201).json(faculty);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getFaculties = async (req, res) => {
  try {
    const faculties = await Faculty.find().populate("subjects availability");
    res.json(faculties);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getFaculty = async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.params.id).populate(
      "subjects availability",
    );
    if (!faculty) return res.status(404).json({ error: "Not found" });
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateFaculty = async (req, res) => {
  try {
    const faculty = await Faculty.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (faculty)
      await auditService.log("update_faculty", req.user && req.user._id, {
        faculty: faculty._id,
      });
    if (!faculty) return res.status(404).json({ error: "Not found" });
    res.json(faculty);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteFaculty = async (req, res) => {
  try {
    const faculty = await Faculty.findByIdAndDelete(req.params.id);
    if (faculty)
      await auditService.log("delete_faculty", req.user && req.user._id, {
        faculty: faculty._id,
      });
    if (!faculty) return res.status(404).json({ error: "Not found" });
    res.json({ message: "deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
