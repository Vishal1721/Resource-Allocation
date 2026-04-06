const mongoose = require("mongoose");

const TimetableSchema = new mongoose.Schema(
  {
    faculty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Faculty",
      required: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    timeslot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TimeSlot",
      required: true,
    },
    date: { type: Date, required: true },
  },
  { timestamps: true },
);

// unique indexes to prevent duplicate bookings
TimetableSchema.index({ faculty: 1, timeslot: 1, date: 1 }, { unique: true });
TimetableSchema.index({ room: 1, timeslot: 1, date: 1 }, { unique: true });
TimetableSchema.index({ course: 1, timeslot: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Timetable", TimetableSchema);
