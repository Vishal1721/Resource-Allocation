const TimeSlot = require("../models/TimeSlot");
const auditService = require("../services/auditService");

exports.createTimeSlot = async (req, res) => {
  try {
    const slot = new TimeSlot(req.body);
    await slot.save();
    await auditService.log("create_timeslot", req.user && req.user._id, {
      timeslot: slot._id,
    });
    res.status(201).json(slot);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getTimeSlots = async (req, res) => {
  try {
    const slots = await TimeSlot.find();
    res.json(slots);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getTimeSlot = async (req, res) => {
  try {
    const slot = await TimeSlot.findById(req.params.id);
    if (!slot) return res.status(404).json({ error: "Not found" });
    res.json(slot);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateTimeSlot = async (req, res) => {
  try {
    const slot = await TimeSlot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (slot)
      await auditService.log("update_timeslot", req.user && req.user._id, {
        timeslot: slot._id,
      });
    if (!slot) return res.status(404).json({ error: "Not found" });
    res.json(slot);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteTimeSlot = async (req, res) => {
  try {
    const slot = await TimeSlot.findByIdAndDelete(req.params.id);
    if (slot)
      await auditService.log("delete_timeslot", req.user && req.user._id, {
        timeslot: slot._id,
      });
    if (!slot) return res.status(404).json({ error: "Not found" });
    res.json({ message: "deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
