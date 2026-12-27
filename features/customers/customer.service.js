const jwt = require("jsonwebtoken");

const Customer = require("./customer.model");
const AppError = require("../../utils/AppError");
const sendEmail = require("../../utils/sendEmail");

// the same token her own auth service signs: id, role and the version
const signToken = (customer) => {
  // accounts made before the version existed count as version 0
  const version = customer.tokenVersion ?? 0;

  return jwt.sign({ id: customer._id, role: "customer", version }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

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

  return { token: signToken(customer), customer };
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

const forgotPassword = async (email) => {
  // the link can only go out when the mail account is in the environment,
  // so say that plainly instead of failing while sending
  if (!process.env.MAIL_USER || !process.env.MAIL_APP_PASSWORD) {
    throw new AppError("The reset email is not set up yet, the shop owner has to add the mail account", 503);
  }

  const customer = await Customer.findOne({ email });

  // same answer either way, so nobody can guess which emails we have
  if (customer) {
    const token = customer.createResetToken();
    customer.tokenVersion = (customer.tokenVersion ?? 0) + 1; // old sessions die once the reset starts
    await customer.save({ validateBeforeSave: false });

    await sendEmail({
      to: customer.email,
      subject: "Reset your password",
      name: customer.name,
      link: `${process.env.RESET_PASSWORD_URL}/${token}`,
    });
  }

  return "If this email is registered with us, a reset link is on its way";
};

const resetPassword = async (token, password) => {
  const crypto = require("crypto");
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const customer = await Customer.findOne({
    resetToken: hashedToken,
    resetTokenExpiresAt: { $gt: Date.now() },
  });

  if (!customer) {
    throw new AppError("This reset link is wrong or its time is over, ask for a new one", 400);
  }

  customer.password = password;
  customer.resetToken = undefined;
  customer.resetTokenExpiresAt = undefined;
  customer.tokenVersion = (customer.tokenVersion ?? 0) + 1;
  await customer.save();

  return customer;
};

module.exports = { register, login, whoAmI, editName, forgotPassword, resetPassword };
