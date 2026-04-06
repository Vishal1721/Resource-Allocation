const express = require("express");
const router = express.Router();
const slotController = require("../controllers/timeSlotController");
const { authenticate, authorize } = require("../middleware/auth");

// admin manages timeslots
router.use(authenticate, authorize("admin"));

router.post("/", slotController.createTimeSlot);
router.get("/", slotController.getTimeSlots);
router.get("/:id", slotController.getTimeSlot);
router.put("/:id", slotController.updateTimeSlot);
router.delete("/:id", slotController.deleteTimeSlot);

module.exports = router;
