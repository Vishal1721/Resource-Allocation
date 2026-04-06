const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const { authenticate, authorize } = require("../middleware/auth");

// reports accessible to admin (and maybe faculty for their own workload)
router.use(authenticate);

router.get(
  "/faculty-workload",
  authorize(["admin", "faculty"]),
  reportController.facultyWorkload
);
router.get(
  "/room-utilization",
  authorize("admin"),
  reportController.roomUtilization,
);

router.get(
  "/timetable/export/pdf",
  authorize("admin"),
  reportController.exportPdf,
);
router.get(
  "/timetable/export/excel",
  authorize("admin"),
  reportController.exportExcel,
);

router.get("/audit-logs", authorize("admin"), reportController.getAuditLogs);

module.exports = router;
