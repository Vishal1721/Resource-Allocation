const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "faculty", "student"],
      default: "faculty",
    },
    // link to faculty document when a faculty user
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: "Faculty" },
    // link to course document when a student user
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    // admin-controlled flag: whether student can view timetable
    canViewTimetable: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", UserSchema);
