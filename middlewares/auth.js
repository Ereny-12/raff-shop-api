const jwt = require("jsonwebtoken");

const User = require("../features/users/user.model");
const AppError = require("../utils/AppError");

// reads the Bearer token, checks it, and puts the user on the request
const protect = async (req, res, next) => {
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

  const user = await User.findById(payload.id);

  // tokenVersion changes every time the password changes, so old tokens die
  if (!user || user.isDeleted || user.tokenVersion !== payload.version) {
    return next(new AppError("This account is not allowed to do this right now", 401));
  }

  req.user = user;
  next();
};

module.exports = protect;
