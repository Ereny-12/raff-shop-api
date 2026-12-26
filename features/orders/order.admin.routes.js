const router = require("express").Router();

const Order = require("./order.model");
const AppError = require("../../utils/AppError");
const escapeRegex = require("../../utils/escapeRegex");
const activityService = require("../activity/activity.service");
const { toAdminOrder } = require("../../utils/serializers");

const STATUSES = ["pending", "confirmed", "cancelled"];

// GET /api/admin/orders
const list = async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

  const filter = {};

  if (req.query.status && STATUSES.includes(String(req.query.status))) {
    filter.status = String(req.query.status);
  }

  if (req.query.search && String(req.query.search).trim()) {
    const term = new RegExp(escapeRegex(String(req.query.search).trim()), "i");
    filter.$or = [{ "customer.fullName": term }, { "customer.phone": term }, { "customer.city": term }];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    status: "success",
    results: orders.length,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    orders: orders.map(toAdminOrder),
  });
};

// GET /api/admin/orders/:id
const read = async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new AppError("There is no order with this id", 404);
  }

  res.status(200).json({ status: "success", order: toAdminOrder(order) });
};

// PATCH /api/admin/orders/:id/status
const changeStatus = async (req, res) => {
  const status = String((req.body || {}).status || "");

  if (!STATUSES.includes(status)) {
    throw new AppError(`The status must be one of: ${STATUSES.join(", ")}`, 400);
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new AppError("There is no order with this id", 404);
  }

  const previousStatus = order.status;
  order.status = status;
  await order.save();

  await activityService.record({
    actor: req.admin,
    action: "status-change",
    entity: "order",
    entityId: order._id,
    label: `#${String(order._id).slice(-6).toUpperCase()} · ${order.customer.fullName}`,
    changes: [{ field: "status", from: previousStatus, to: order.status }],
    req,
  });

  res.status(200).json({ status: "success", order: toAdminOrder(order) });
};

router.get("/", list);
router.get("/:id", read);
router.patch("/:id/status", changeStatus);

module.exports = router;
