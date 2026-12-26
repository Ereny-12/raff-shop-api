const orderService = require("./order.service");

// POST /api/orders
const create = async (req, res) => {
  const order = await orderService.addOrder(req.body);

  res.status(201).json({ status: "success", message: "Order received", order });
};

// GET /api/orders/:id
const read = async (req, res) => {
  const order = await orderService.readOrder(req.params.id);

  res.status(200).json({ status: "success", order });
};

module.exports = { create, read };
