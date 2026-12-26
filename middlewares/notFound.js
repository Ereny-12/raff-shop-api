const AppError = require("../utils/AppError");

// runs only when no route above matched
const notFound = (req, res, next) => {
  next(new AppError(`The route ${req.originalUrl} is not part of this API`, 404));
};

module.exports = notFound;
