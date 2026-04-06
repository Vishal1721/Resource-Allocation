// workloadService.js
// Functions for calculating faculty workloads

const Timetable = require("../models/Timetable");

function getEntryHours(entry) {
  if (!entry?.timeslot?.start_time || !entry?.timeslot?.end_time) {
    return 1;
  }

  const [startHour, startMinute] = entry.timeslot.start_time
    .split(":")
    .map(Number);
  const [endHour, endMinute] = entry.timeslot.end_time.split(":").map(Number);

  if (
    [startHour, startMinute, endHour, endMinute].some((value) =>
      Number.isNaN(value),
    )
  ) {
    return 1;
  }

  const startTotalMinutes = startHour * 60 + startMinute;
  const endTotalMinutes = endHour * 60 + endMinute;
  const durationMinutes = endTotalMinutes - startTotalMinutes;

  if (durationMinutes <= 0) {
    return 1;
  }

  return durationMinutes / 60;
}

exports.calculateWorkload = async (facultyId, { start, end } = {}) => {
  const filter = { faculty: facultyId };
  if (start || end) {
    filter.date = {};
    if (start) filter.date.$gte = new Date(start);
    if (end) filter.date.$lte = new Date(end);
  }
  const entries = await Timetable.find(filter).populate(
    "subject course room timeslot",
  );
  const totalHours = entries.reduce(
    (sum, entry) => sum + getEntryHours(entry),
    0,
  );
  const uniqueSubjects = new Set(
    entries.map((entry) => String(entry.subject?._id || entry.subject || "")),
  );
  return {
    totalClasses: entries.length,
    totalHours,
    total_hours: totalHours,
    subjectCount: uniqueSubjects.has("")
      ? uniqueSubjects.size - 1
      : uniqueSubjects.size,
    subjects: entries.map((entry) => entry.subject).filter(Boolean),
    entries,
  };
};
