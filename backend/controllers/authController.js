const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auditService = require("../services/auditService");

exports.getRegistrationOptions = async (_req, res) => {
  try {
    const Course = require("../models/Course");
    const Faculty = require("../models/Faculty");

    const [courses, faculties] = await Promise.all([
      Course.find().select("name semester").sort({ name: 1 }),
      Faculty.find().select("name department").sort({ name: 1 }),
    ]);

    res.json({ courses, faculties });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.register = async (req, res) => {
  try {
    const { username, password, role, faculty, course } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "username and password required" });
    }
    const existing = await User.findOne({ username });
    if (existing) return res.status(409).json({ error: "Username taken" });
    const hash = await bcrypt.hash(password, 10);
    const userData = { username, password: hash, role };
    if (role === "faculty" && faculty) userData.faculty = faculty;
    if (role === "student" && course) {
      userData.course = course;
      userData.canViewTimetable = true;
    }
    const user = new User(userData);
    await user.save();
    const populatedUser = await User.findById(user._id)
      .populate("faculty", "_id name department")
      .populate("course", "_id name semester");
    await auditService.log("register", user._id, { role: user.role });
    res.status(201).json({
      id: populatedUser._id,
      username: populatedUser.username,
      role: populatedUser.role,
      faculty: populatedUser.faculty || null,
      course: populatedUser.course || null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "username and password required" });
    }
    const user = await User.findOne({ username })
      .populate("faculty", "_id name department")
      .populate("course", "_id name semester");
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "8h" },
    );
    await auditService.log("login", user._id, { role: user.role });
    res.json({
      token,
      role: user.role,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        faculty: user.faculty || null,
        course: user.course || null,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
