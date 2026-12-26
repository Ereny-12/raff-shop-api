const dashboardService = require("./dashboard.service");

// GET /api/admin/stats
const stats = async (req, res) => {
  const numbers = await dashboardService.readStats();

  res.status(200).json({ status: "success", stats: numbers });
};

module.exports = { stats };
