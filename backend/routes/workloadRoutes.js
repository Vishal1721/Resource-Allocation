const express = require("express");
const router = express.Router();
const workloadController = require("../controllers/workloadController");
const { authenticate, authorize } = require("../middleware/auth");

// faculty or admin can view workload (optionally specifying facultyId)
router.get(
  "/",
  authenticate,
  authorize(["admin", "faculty"]),
  workloadController.getWorkload,
);
router.get(
  "/:facultyId",
  authenticate,
  authorize(["admin", "faculty"]),
  workloadController.getWorkload,
);

module.exports = router;
