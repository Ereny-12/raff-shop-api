const Product = require("../products/product.model");
const Order = require("../orders/order.model");
const Activity = require("../activity/activity.model");
const { toAdminOrder, toActivityEntry } = require("../../utils/serializers");

// a product with 5 or fewer pieces left is worth a warning on the dashboard
const LOW_STOCK_THRESHOLD = 5;

const readStats = async () => {
  const [
    products,
    lowStock,
    outOfStock,
    orders,
    pendingOrders,
    confirmedOrders,
    cancelledOrders,
    revenue,
    recentOrders,
    recentActivity,
  ] = await Promise.all([
    Product.countDocuments({ isDeleted: false }),
    Product.countDocuments({ isDeleted: false, stock: { $gt: 0, $lte: LOW_STOCK_THRESHOLD } }),
    Product.countDocuments({ isDeleted: false, stock: { $lte: 0 } }),
    Order.countDocuments({}),
    Order.countDocuments({ status: "pending" }),
    Order.countDocuments({ status: "confirmed" }),
    Order.countDocuments({ status: "cancelled" }),
    Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: "$subtotal" } } },
    ]),
    Order.find({}).sort({ createdAt: -1 }).limit(5),
    Activity.find({}).sort({ createdAt: -1 }).limit(6),
  ]);

  return {
    products,
    lowStock,
    outOfStock,
    orders,
    pendingOrders,
    confirmedOrders,
    cancelledOrders,
    revenue: revenue.length ? revenue[0].total : 0,
    lowStockThreshold: LOW_STOCK_THRESHOLD,
    recentOrders: recentOrders.map(toAdminOrder),
    recentActivity: recentActivity.map(toActivityEntry),
  };
};

module.exports = { readStats, LOW_STOCK_THRESHOLD };
