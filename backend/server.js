require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// route imports
const authRoutes = require("./routes/authRoutes");
const facultyRoutes = require("./routes/facultyRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const roomRoutes = require("./routes/roomRoutes");
const timetableRoutes = require("./routes/timetableRoutes");
const courseRoutes = require("./routes/courseRoutes");
const workloadRoutes = require("./routes/workloadRoutes");
const timeSlotRoutes = require("./routes/timeSlotRoutes");
const reportRoutes = require("./routes/reportRoutes");
const userRoutes = require("./routes/userRoutes");
const app = express();

// middleware
app.use(cors());
app.use(express.json());

// connect to database
connectDB();

// routes
app.use("/api/auth", authRoutes);
app.use("/api/faculties", facultyRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/timetable", timetableRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/workload", workloadRoutes);
app.use("/api/timeslots", timeSlotRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/users", userRoutes);
// basic health check
app.get("/api/ping", (req, res) => {
  res.json({ message: "pong" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err);
});
