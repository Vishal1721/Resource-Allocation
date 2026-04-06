const mongoose = require("mongoose");

const FacultySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    department: { type: String },
    // subjects taught by this faculty member
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Subject" }],
    // availability timeslots the faculty is free for scheduling
    availability: [{ type: mongoose.Schema.Types.ObjectId, ref: "TimeSlot" }],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Faculty", FacultySchema);
