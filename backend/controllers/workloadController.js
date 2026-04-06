const workloadService = require("../services/workloadService");

exports.getWorkload = async (req, res) => {
  try {
    const facultyId = req.params.facultyId || (req.user && req.user.faculty);
    if (!facultyId)
      return res.status(400).json({ error: "faculty id required" });
    const { start, end } = req.query;
    const data = await workloadService.calculateWorkload(facultyId, {
      start,
      end,
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
