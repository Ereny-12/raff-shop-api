// our own error class, so we can decide the status code and the message
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = true; // an error we expected, not a bug in the code

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
