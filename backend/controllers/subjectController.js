const Subject = require("../models/Subject");
const auditService = require("../services/auditService");

function normalizeRequiredHours(value) {
  const hours = Number(value);
  if (!Number.isFinite(hours) || hours < 1) {
    return 1;
  }
  return Math.floor(hours);
}

exports.createSubject = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      required_hours: normalizeRequiredHours(req.body.required_hours),
    };
    const subject = new Subject(payload);
    await subject.save();
    await auditService.log("create_subject", req.user && req.user._id, {
      subject: subject._id,
    });
    res.status(201).json(subject);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find().populate("faculty course");
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id).populate(
      "faculty course",
    );
    if (!subject) return res.status(404).json({ error: "Not found" });
    res.json(subject);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateSubject = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      required_hours: normalizeRequiredHours(req.body.required_hours),
    };
    const subject = await Subject.findByIdAndUpdate(req.params.id, payload, {
      new: true,
    });
    if (subject)
      await auditService.log("update_subject", req.user && req.user._id, {
        subject: subject._id,
      });
    if (!subject) return res.status(404).json({ error: "Not found" });
    res.json(subject);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);
    if (subject)
      await auditService.log("delete_subject", req.user && req.user._id, {
        subject: subject._id,
      });
    if (!subject) return res.status(404).json({ error: "Not found" });
    res.json({ message: "deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
