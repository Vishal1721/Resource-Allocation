const express = require("express");
const router = express.Router();
const facultyController = require("../controllers/facultyController");
const { authenticate, authorize } = require("../middleware/auth");

// only admins can manage faculty
router.use(authenticate, authorize("admin"));

router.post("/", facultyController.createFaculty);
router.get("/", facultyController.getFaculties);
router.get("/:id", facultyController.getFaculty);
router.patch("/:id", facultyController.updateFaculty);
router.delete("/:id", facultyController.deleteFaculty);

module.exports = router;
