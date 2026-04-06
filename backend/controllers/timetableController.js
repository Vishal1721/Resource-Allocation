const Timetable = require("../models/Timetable");

// helper to check conflicts for faculty, room, or course
async function hasConflict({ faculty, room, subject, course, timeslot, date }) {
  const query = { timeslot, date };
  // check faculty
  const facultyMatch = await Timetable.findOne({ ...query, faculty });
  if (facultyMatch) return { type: "faculty", entry: facultyMatch };
  // check room
  const roomMatch = await Timetable.findOne({ ...query, room });
  if (roomMatch) return { type: "room", entry: roomMatch };
  // check course: if a course value is provided, look for existing entry with same course
  if (course) {
    const courseEntry = await Timetable.findOne({ ...query, course });
    if (courseEntry) return { type: "course", entry: courseEntry };
  }
  return null;
}

const auditService = require("../services/auditService");

exports.createEntry = async (req, res) => {
  try {
    const { faculty, room, subject, timeslot, date } = req.body;
    if (!faculty || !room || !subject || !timeslot || !date) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    // compute course id from subject once and check conflicts
    const Subject = require("../models/Subject");
    const subjDoc = await Subject.findById(subject);
    const courseId = subjDoc ? subjDoc.course : null;
    const conflict = await hasConflict({
      faculty,
      room,
      subject,
      course: courseId,
      timeslot,
      date,
    });
    if (conflict) {
      return res.status(409).json({ error: "Conflict detected", conflict });
    }
    const entry = new Timetable({
      faculty,
      room,
      subject,
      timeslot,
      date,
      course: courseId,
    });
    await entry.save();
    await auditService.log("create_timetable_entry", req.user && req.user._id, {
      entry: entry._id,
    });
    res.status(201).json(entry);
  } catch (err) {
    // unique index violation also indicates conflict
    if (err.code === 11000) {
      return res.status(409).json({ error: "Conflict - duplicate entry" });
    }
    res.status(400).json({ error: err.message });
  }
};

// Returns timetable entries, supports filtering by faculty, course, date range
exports.getTimetable = async (req, res) => {
  try {
    const { faculty, course, department, start, end } = req.query;
    const filter = {};

    if (req.user?.role === "student") {
      if (!req.user.canViewTimetable) {
        return res.status(403).json({
          error: "Your timetable access is disabled. Please contact admin.",
        });
      }

      if (!req.user.course) {
        return res.status(400).json({
          error: "No course is assigned to your account. Please contact admin.",
        });
      }
      filter.course = req.user.course;
    }

    if (req.user?.role === "faculty") {
      if (!req.user.faculty) {
        return res.json([]);
      }
      filter.faculty = req.user.faculty;
    }

    if (faculty && req.user?.role !== "faculty") filter.faculty = faculty;

    if (course && req.user?.role !== "student") {
      const Subject = require("../models/Subject");
      const subjects = await Subject.find({ course }).select("_id");
      filter.subject = { $in: subjects.map((s) => s._id) };
    }

    if (department && req.user?.role === "admin") {
      const Faculty = require("../models/Faculty");
      const facs = await Faculty.find({ department }).select("_id");
      filter.faculty = { $in: facs.map((f) => f._id) };
    }

    if (start || end) {
      filter.date = {};
      if (start) filter.date.$gte = new Date(start);
      if (end) filter.date.$lte = new Date(end);
    }

    const entries = await Timetable.find(filter)
      .populate("faculty", "name department")
      .populate("subject", "name code")
      .populate("course", "name semester")
      .populate("room", "room_number capacity")
      .populate("timeslot", "day start_time end_time");

    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
