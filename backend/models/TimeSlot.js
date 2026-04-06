const mongoose = require("mongoose");

const TimeSlotSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    start_time: { type: String, required: true },
    end_time: { type: String, required: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("TimeSlot", TimeSlotSchema);
