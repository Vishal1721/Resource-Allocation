// schedulingService.js
// Simple scheduling logic for generating conflict-free timetables

const Timetable = require("../models/Timetable");
const Subject = require("../models/Subject");
const Room = require("../models/Room");
const TimeSlot = require("../models/TimeSlot");
const Faculty = require("../models/Faculty");

function normalizeDepartment(value) {
  return (value || "").toString().trim().toLowerCase();
}

function departmentAcronym(value) {
  return normalizeDepartment(value)
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("");
}

function matchesDepartment(candidate, requested) {
  const c = normalizeDepartment(candidate);
  const r = normalizeDepartment(requested);
  if (!r) return true;
  if (!c) return false;
  if (c === r) return true;
  if (c.includes(r) || r.includes(c)) return true;
  if (departmentAcronym(candidate) === r) return true;
  return false;
}

// check if a given combination conflicts with existing entries
async function checkConflict(entry) {
  const { faculty, room, subject, course, timeslot, date } = entry;
  const where = { timeslot, date };
  let conflict;
  conflict = await Timetable.findOne({ ...where, faculty });
  if (conflict) return { type: "faculty", conflict };
  conflict = await Timetable.findOne({ ...where, room });
  if (conflict) return { type: "room", conflict };
  // course conflict
  if (course) {
    conflict = await Timetable.findOne({ ...where, course });
    if (conflict) return { type: "course", conflict };
  }
  conflict = await Timetable.findOne({ ...where, subject });
  if (conflict) return { type: "subject", conflict };
  return null;
}

// params: { startDate, endDate }
exports.generateSchedule = async ({ startDate, endDate, department } = {}) => {
  const diagnostics = {
    subjects: 0,
    rooms: 0,
    timeslots: 0,
    filteredByDepartment: 0,
  };
  // optionally clear existing entries in the requested range/department
  const deletionFilter = {};
  if (startDate || endDate) {
    deletionFilter.date = {};
    if (startDate) deletionFilter.date.$gte = new Date(startDate);
    if (endDate) deletionFilter.date.$lte = new Date(endDate);
  }
  if (department) {
    const facs = await Faculty.find().select("_id department");
    const matchedFaculties = facs.filter((f) =>
      matchesDepartment(f.department, department),
    );
    deletionFilter.faculty = { $in: matchedFaculties.map((f) => f._id) };
  }
  if (Object.keys(deletionFilter).length) {
    await Timetable.deleteMany(deletionFilter);
  }

  // naive generator: iterate subjects ordered by priority, assign first available room/timeslot
  let subjects = await Subject.find().populate({
    path: "faculty",
    populate: { path: "availability" },
  });
  diagnostics.subjects = subjects.length;
  // filter by department if requested
  if (department) {
    subjects = subjects.filter(
      (s) => s.faculty && matchesDepartment(s.faculty.department, department),
    );
    diagnostics.filteredByDepartment = subjects.length;
  }
  // sort by mapped weight of priority strings
  const weight = { HIGH: 3, MEDIUM: 2, LOW: 1 };
  subjects = subjects.sort(
    (a, b) => (weight[b.priority] || 0) - (weight[a.priority] || 0),
  );
  const rooms = await Room.find();
  const timeslots = await TimeSlot.find();
  diagnostics.rooms = rooms.length;
  diagnostics.timeslots = timeslots.length;
  const output = [];

  // for each subject, convert required_hours into sessions and try scheduling them
  const now = new Date();

  for (const subject of subjects) {
    const requiredHours = Number(subject.required_hours);
    let remaining =
      Number.isFinite(requiredHours) && requiredHours > 0
        ? Math.floor(requiredHours)
        : 1;
    const placedEntries = [];
    // determine effective date range
    const subStart = subject.start_date ? new Date(subject.start_date) : null;
    const subEnd = subject.end_date ? new Date(subject.end_date) : null;
    const rangeStart = startDate ? new Date(startDate) : subStart || now;
    const rangeEnd = endDate
      ? new Date(endDate)
      : subEnd || new Date(rangeStart.getTime() + 7 * 24 * 60 * 60 * 1000);

    for (
      let d = new Date(rangeStart);
      d <= rangeEnd && remaining > 0;
      d.setDate(d.getDate() + 1)
    ) {
      // derive the weekday name for the current date (e.g. "Monday")
      const weekdayName = d.toLocaleDateString("en-US", {
        weekday: "long",
      });

      for (const ts of timeslots) {
        if (remaining <= 0) break;

        // only consider slots that are intended for the current weekday
        if (ts.day && ts.day !== weekdayName) continue;

        // skip timeslots if faculty availability defined and does not include ts
        if (
          subject.faculty &&
          subject.faculty.availability &&
          subject.faculty.availability.length
        ) {
          const availableIds = subject.faculty.availability.map((a) =>
            a.toString(),
          );
          if (!availableIds.includes(ts._id.toString())) continue;
        }
        for (const room of rooms) {
          if (remaining <= 0) break;
          const candidate = {
            faculty: subject.faculty,
            room: room._id,
            subject: subject._id,
            course: subject.course || null,
            timeslot: ts._id,
            date: new Date(d),
          };
          const conflict = await checkConflict(candidate);
          if (!conflict) {
            const entry = new Timetable(candidate);
            await entry.save();
            output.push(entry);
            placedEntries.push(entry);
            remaining -= 1;
          }
        }
      }
    }
    // if we couldn't schedule all sessions, rollback placed ones for this subject
    if (remaining > 0 && placedEntries.length) {
      for (const e of placedEntries) {
        await Timetable.findByIdAndDelete(e._id);
        output.pop();
      }
    }
  }
  return { output, diagnostics };
};

exports.checkConflict = checkConflict;
