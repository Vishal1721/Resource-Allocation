const workloadService = require("../services/workloadService");
const reportService = require("../services/reportService");
const Faculty = require("../models/Faculty");
const Room = require("../models/Room");
const AuditLog = require("../models/AuditLog");

// returns workload for all faculties or a specific faculty
exports.facultyWorkload = async (req, res) => {
  try {
    const { start, end, facultyId, department } = req.query;
    if (facultyId) {
      const data = await workloadService.calculateWorkload(facultyId, {
        start,
        end,
      });
      return res.json({ facultyId, ...data });
    }
    // all faculties or filtered by department
    const query = {};
    if (department) query.department = department;
    const faculties = await Faculty.find(query);
    const results = [];
    for (const f of faculties) {
      const data = await workloadService.calculateWorkload(f._id, {
        start,
        end,
      });
      results.push({ faculty: f.name, ...data });
    }
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.roomUtilization = async (req, res) => {
  try {
    const { start, end } = req.query;
    // compute counts per room and overall
    const total = {};
    const perRoom = {};
    // reuse reportService for filtering
    const criteria = {};
    if (start) criteria.start = start;
    if (end) criteria.end = end;
    const report = await reportService.generateReport(criteria);
    const entries = report.entries;
    entries.forEach((e) => {
      const roomId = e.room._id.toString();
      perRoom[roomId] = (perRoom[roomId] || 0) + 1;
      total.count = (total.count || 0) + 1;
    });
    // determine percentages
    const rooms = await Room.find();
    const usage = rooms.map((r) => {
      const count = perRoom[r._id.toString()] || 0;
      const percent = total.count ? (count / total.count) * 100 : 0;
      return { room: r.room_number, usage: percent.toFixed(2) };
    });
    res.json(usage);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// stub export endpoints
exports.exportPdf = async (req, res) => {
  // simple text table as placeholder
  try {
    const entries = await require("../models/Timetable")
      .find()
      .populate("faculty room subject timeslot");
    let text = "Date,Subject,Faculty,Room,Time\n";
    entries.forEach((e) => {
      const time = `${e.timeslot.day} ${e.timeslot.start_time}-${e.timeslot.end_time}`;
      text += `${e.date.toISOString().slice(0, 10)},${e.subject.name},${e.faculty.name},${e.room.room_number},${time}\n`;
    });
    res.setHeader("Content-Type", "text/plain");
    res.send(text);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.exportExcel = async (req, res) => {
  try {
    const entries = await require("../models/Timetable")
      .find()
      .populate("faculty room subject timeslot");
    // generate CSV
    let csv = "Date,Subject,Faculty,Room,Time\n";
    entries.forEach((e) => {
      const time = `${e.timeslot.day} ${e.timeslot.start_time}-${e.timeslot.end_time}`;
      csv += `${e.date.toISOString().slice(0, 10)},${e.subject.name},${e.faculty.name},${e.room.room_number},${time}\n`;
    });
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="timetable.csv"',
    );
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// audit logs
exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find().populate("user");
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
