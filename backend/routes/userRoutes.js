const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { authenticate, authorize } = require("../middleware/auth");

router.use(authenticate, authorize("admin"));

router.get("/", userController.getUsers);
router.patch(
  "/:id/timetable-access",
  userController.updateStudentTimetableAccess,
);
router.patch("/:id/course", userController.updateStudentCourse);
router.patch("/:id/faculty", userController.updateFacultyLink);

module.exports = router;
