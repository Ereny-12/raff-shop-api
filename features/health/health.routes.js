const router = require("express").Router();
const mongoose = require("mongoose");

// GET /api/health, a quick way to see that the API and the database are alive
router.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: Math.round(process.uptime()),
  });
});

module.exports = router;
