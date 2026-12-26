const AppError = require("../utils/AppError");

// takes a yup schema and gives back a middleware
const validate = (schema) => async (req, res, next) => {
  try {
    // abortEarly false -> collect every wrong field, not only the first one
    // stripUnknown true -> any extra key the user sends is removed
    req.body = await schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    next();
  } catch (error) {
    next(new AppError(error.errors.join(", "), 400));
  }
};

module.exports = validate;
