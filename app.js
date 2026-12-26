const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const productRoutes = require("./features/products/product.routes");
const userRoutes = require("./features/users/user.routes");
const authRoutes = require("./features/auth/auth.routes");

// the parts that were added on top of the course project: customers, orders and the dashboard
const customerRoutes = require("./features/customers/customer.routes");
const orderRoutes = require("./features/orders/order.routes");
const adminAuthRoutes = require("./features/admins/admin.routes");
const adminProductRoutes = require("./features/products/product.admin.routes");
const adminOrderRoutes = require("./features/orders/order.admin.routes");
const adminDashboardRoutes = require("./features/dashboard/dashboard.routes");
const adminActivityRoutes = require("./features/activity/activity.routes");
const healthRoutes = require("./features/health/health.routes");
const protectAdmin = require("./middlewares/adminAuth");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

// let the query string keep its brackets, so ?price[gte]=100 works
app.set("query parser", "extended");

// security headers
app.use(helmet());

// allow the front end to call us from another origin
app.use(cors());

// read the JSON body
app.use(express.json());

// any file inside public can be opened directly from the browser
app.use(express.static("public"));

// log every request
app.use(morgan("dev"));

// max 200 requests per 15 minutes from the same IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { message: "Too many requests from this address, please slow down and try again later" },
});

app.get("/", (req, res) => {
  res.status(200).json({ message: "Shop API is alive", docs: "/api/products" });
});

app.use("/api", apiLimiter);

app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);

// the storefront customers: sign up, sign in and the profile page
app.use("/api/customers", customerRoutes);

// the orders that come from the storefront checkout
app.use("/api/orders", orderRoutes);

// the dashboard: signing in is public, everything else needs an admin token
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/admin/products", protectAdmin, adminProductRoutes);
app.use("/api/admin/orders", protectAdmin, adminOrderRoutes);
app.use("/api/admin/stats", protectAdmin, adminDashboardRoutes);
app.use("/api/admin/activity-log", protectAdmin, adminActivityRoutes);

// a quick check that the API and the database are alive
app.use("/api/health", healthRoutes);

// any route we did not define
app.use(notFound);

// the only place that builds an error response
app.use(errorHandler);

module.exports = app;
