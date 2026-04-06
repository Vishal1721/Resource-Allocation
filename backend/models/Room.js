const mongoose = require("mongoose");

const RoomSchema = new mongoose.Schema(
  {
    room_number: { type: String, required: true, unique: true },
    room_type: {
      type: String,
      enum: ["classroom", "lab", "seminar"],
      default: "classroom",
    },
    capacity: { type: Number, default: 0 },
    department: { type: String },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Room", RoomSchema);
