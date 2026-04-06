const express = require("express");
const router = express.Router();
const subjectController = require("../controllers/subjectController");
const { authenticate, authorize } = require("../middleware/auth");

router.use(authenticate, authorize("admin"));

router.post("/", subjectController.createSubject);
router.get("/", subjectController.getSubjects);
router.get("/:id", subjectController.getSubject);
router.put("/:id", subjectController.updateSubject);
router.delete("/:id", subjectController.deleteSubject);

module.exports = router;
