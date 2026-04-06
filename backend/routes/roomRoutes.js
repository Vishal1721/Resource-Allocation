const express = require("express");
const router = express.Router();
const roomController = require("../controllers/roomController");
const { authenticate, authorize } = require("../middleware/auth");

router.use(authenticate, authorize("admin"));

router.post("/", roomController.createRoom);
router.get("/", roomController.getRooms);
router.get("/:id", roomController.getRoom);
router.put("/:id", roomController.updateRoom);
router.delete("/:id", roomController.deleteRoom);

module.exports = router;
