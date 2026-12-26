const AppError = require("../utils/AppError");

// development: everything, including the stack
const sendDetailedError = (error, res) => {
  res.status(error.statusCode || 500).json({
    status: error.status || "error",
    message: error.message,
    stack: error.stack,
  });
};

// production: only a message the user can understand
const sendCleanError = (error, res) => {
  res.status(error.statusCode || 500).json({
    status: error.status || "error",
    message: error.isOperational ? error.message : "Something broke on our side, please try again later",
  });
};

module.exports = (error, req, res, next) => {
  let finalError = error;

  // Mongo: the same value already exists in a unique field
  if (finalError.code === 11000) {
    const field = Object.keys(finalError.keyValue || {})[0] || "value";
    finalError = new AppError(`This ${field} is already used by another account`, 409);
  }

  // Mongo: the id we received cannot be an ObjectId
  if (finalError.name === "CastError") {
    finalError = new AppError("The id you sent does not look like a valid database id", 400);
  }

  // Mongoose: the document did not pass the schema rules
  if (finalError.name === "ValidationError") {
    const firstProblem = Object.values(finalError.errors)[0];
    finalError = new AppError(firstProblem.message, 400);
  }

  if (process.env.NODE_ENV === "development") {
    return sendDetailedError(finalError, res);
  }

  return sendCleanError(finalError, res);
};
