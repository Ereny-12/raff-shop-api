const mongoose = require("mongoose");

const Order = require("./order.model");
const Product = require("../products/product.model");
const AppError = require("../../utils/AppError");

const addOrder = async ({ items, customer }) => {
  // 1. check every line first, so a bad order never takes stock for nothing
  const lines = [];

  for (const item of items) {
    if (!mongoose.isValidObjectId(item.product)) {
      throw new AppError("One of the products in the order does not look right", 400);
    }

    const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const product = await Product.findOne({ _id: item.product });

    if (!product) {
      throw new AppError("One of the products no longer exists", 400);
    }

    if (typeof product.stock === "number" && product.stock < quantity) {
      throw new AppError(`Only ${product.stock} left of ${product.name}`, 409);
    }

    lines.push({ product, quantity });
  }

  // 2. take the stock
  for (const line of lines) {
    await Product.updateOne({ _id: line.product._id }, { $inc: { stock: -line.quantity } });
  }

  // 3. save the order with the price it had today
  const orderLines = lines.map((line) => ({
    product: line.product._id,
    name: line.product.name,
    price: line.product.price,
    quantity: line.quantity,
  }));

  const order = await Order.create({
    items: orderLines,
    customer,
    subtotal: orderLines.reduce((sum, line) => sum + line.price * line.quantity, 0),
    status: "pending",
  });

  return order;
};

const readOrder = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("The order id does not look right", 400);
  }

  const order = await Order.findById(id);

  if (!order) {
    throw new AppError("We could not find this order", 404);
  }

  return order;
};

module.exports = { addOrder, readOrder };
