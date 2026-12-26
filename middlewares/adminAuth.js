const jwt = require("jsonwebtoken");

const Admin = require("../features/admins/admin.model");
const AppError = require("../utils/AppError");

// reads the Bearer token, checks it, and puts the admin on the request
const protectAdmin = async (req, res, next) => {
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

  const admin = await Admin.findById(payload.id);

  if (!admin) {
    return next(new AppError("This account is not allowed to do this right now", 401));
  }

  req.admin = admin;
  next();
};

module.exports = protectAdmin;
