const express = require("express");
const router = express.Router();
const timetableController = require("../controllers/timetableController");
const { authenticate, authorize } = require("../middleware/auth");
const Timetable = require("../models/Timetable");

router.post(
  "/",
  authenticate,
  authorize("admin"),
  timetableController.createEntry,
);

router.post("/generate", authenticate, authorize("admin"), async (req, res) => {
  try {
    const schedulingService = require("../services/schedulingService");
    const auditService = require("../services/auditService");

    const { startDate, endDate, department } = req.body;

    const { output: entriesGenerated, diagnostics } =
      await schedulingService.generateSchedule({
        startDate,
        endDate,
        department,
      });

    // populate newly created entries
    const populatedEntries = await Timetable.find({
      _id: { $in: entriesGenerated.map((e) => e._id) },
    })
      .populate("faculty", "name department")
      .populate("subject", "name code")
      .populate("course", "name semester")
      .populate("room", "room_number capacity")
      .populate("timeslot", "day start_time end_time");

    await auditService.log("generate_timetable", req.user && req.user._id, {
      count: populatedEntries.length,
      department,
      startDate,
      endDate,
    });

    res.json({
      generated: populatedEntries.length,
      entries: populatedEntries,
      diagnostics,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/", authenticate, timetableController.getTimetable);

module.exports = router;
