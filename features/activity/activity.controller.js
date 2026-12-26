const Activity = require("./activity.model");
const { toActivityEntry } = require("../../utils/serializers");
const escapeRegex = require("../../utils/escapeRegex");

const ACTIONS = ["login", "create", "update", "delete", "status-change"];
const ENTITIES = ["product", "order", "admin"];

// GET /api/admin/activity-log
const list = async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));

  const filter = {};

  if (req.query.action && ACTIONS.includes(String(req.query.action))) {
    filter.action = String(req.query.action);
  }

  if (req.query.entity && ENTITIES.includes(String(req.query.entity))) {
    filter.entity = String(req.query.entity);
  }

  if (req.query.search && String(req.query.search).trim()) {
    const term = new RegExp(escapeRegex(String(req.query.search).trim()), "i");
    filter.$or = [{ label: term }, { "actor.name": term }, { "actor.email": term }, { ip: term }];
  }

  const [entries, total] = await Promise.all([
    Activity.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Activity.countDocuments(filter),
  ]);

  res.status(200).json({
    status: "success",
    results: entries.length,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    entries: entries.map(toActivityEntry),
  });
};

module.exports = { list };
