const mongoose = require("mongoose");

const SubjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: "Faculty" },
    // priority levels: HIGH, MEDIUM, LOW
    priority: {
      type: String,
      enum: ["HIGH", "MEDIUM", "LOW"],
      default: "MEDIUM",
    },
    required_hours: { type: Number, default: 0 },
    start_date: { type: Date },
    end_date: { type: Date },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Subject", SubjectSchema);
