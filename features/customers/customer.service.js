const Customer = require("./customer.model");
const AppError = require("../../utils/AppError");
const signToken = require("../../utils/signToken");

const register = async ({ name, email, password }) => {
  const alreadyThere = await Customer.findOne({ email });

  if (alreadyThere) {
    throw new AppError("This email already has an account with us, try signing in", 409);
  }

  // the storefront signs the shopper in right after signup, so the account is ready at once
  const customer = await Customer.create({ name, email, password, isConfirmed: true });

  return customer;
};

const login = async (email, password) => {
  const customer = await Customer.findOne({ email }).select("+password");

  if (!customer) {
    throw new AppError("We have no account with this email", 404);
  }

  const correctPassword = await customer.verifyPassword(password);

  if (!correctPassword) {
    throw new AppError("The email or the password is wrong", 401);
  }

  customer.lastLoginAt = new Date();
  await customer.save({ validateBeforeSave: false });

  return { token: signToken(customer, "customer"), customer };
};

const whoAmI = async (id) => {
  const customer = await Customer.findById(id);

  if (!customer) {
    throw new AppError("This account is not here any more", 404);
  }

  return customer;
};

const editName = async (customer, name) => {
  customer.name = name;
  await customer.save({ validateBeforeSave: false });

  return customer;
};

module.exports = { register, login, whoAmI, editName };
