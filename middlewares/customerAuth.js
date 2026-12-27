const jwt = require("jsonwebtoken");

const Customer = require("../features/customers/customer.model");
const AppError = require("../utils/AppError");

// reads the Bearer token, checks it, and puts the shopper on the request
const protectCustomer = async (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next(new AppError("You have to sign in before doing this", 401));
  }

  const token = authorization.split(" ")[1];

  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return next(new AppError("Your session is over, please sign in again", 401));
  }

  const customer = await Customer.findById(payload.id);

  // tokenVersion changes every time the password changes, so old tokens die.
  // tokens from before the version existed count as version 0
  const version = payload.version ?? 0;
  const storedVersion = customer?.tokenVersion ?? 0;

  if (!customer || storedVersion !== version) {
    return next(new AppError("This account is not allowed to do this right now", 401));
  }

  req.customer = customer;
  next();
};

module.exports = protectCustomer;
