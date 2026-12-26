const jwt = require("jsonwebtoken");

const User = require("../users/user.model");
const AppError = require("../../utils/AppError");
const sendEmail = require("../../utils/sendEmail");

const signToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role, version: user.tokenVersion }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

const register = async ({ name, email, password }) => {
  const alreadyThere = await User.findOne({ email });

  if (alreadyThere) {
    throw new AppError("This email already has an account with us, try signing in", 409);
  }

  const user = new User({ name, email, password });
  const code = user.createOtp();

  // save first, so the account really exists before we promise anything by mail
  await user.save();

  await sendEmail({
    to: user.email,
    subject: "Confirm your email",
    name: user.name,
    code,
  });

  return user;
};

const resendOtp = async (email) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new AppError("We do not have an account with this email", 404);
  }

  if (user.isConfirmed) {
    throw new AppError("This email is already confirmed, you can sign in", 400);
  }

  const code = user.createOtp();
  await user.save();

  await sendEmail({
    to: user.email,
    subject: "Your new confirmation code",
    name: user.name,
    code,
  });

  return user;
};

const confirmEmail = async (email, otp) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new AppError("We do not have an account with this email", 404);
  }

  if (user.isConfirmed) {
    throw new AppError("This email is already confirmed", 400);
  }

  const expired = !user.otpExpiresAt || user.otpExpiresAt < Date.now();

  if (expired || user.otp !== otp) {
    throw new AppError("This code is wrong or its time is over, ask for a new one", 400);
  }

  user.isConfirmed = true;
  user.otp = undefined;
  user.otpExpiresAt = undefined;
  await user.save();

  return user;
};

const login = async (email, password) => {
  const user = await User.findOne({ email });

  if (!user || user.isDeleted) {
    throw new AppError("The email or the password is wrong", 401);
  }

  if (!user.isConfirmed) {
    throw new AppError("Confirm your email first, the code is in your inbox", 403);
  }

  const correctPassword = await user.verifyPassword(password);

  if (!correctPassword) {
    throw new AppError("The email or the password is wrong", 401);
  }

  const token = signToken(user);

  return { token, user };
};

const forgotPassword = async (email) => {
  const user = await User.findOne({ email });

  // same answer either way, so nobody can guess which emails we have
  if (user) {
    const token = user.createResetToken();
    user.tokenVersion += 1; // old sessions die once the reset starts
    await user.save();

    await sendEmail({
      to: user.email,
      subject: "Reset your password",
      name: user.name,
      link: `${process.env.RESET_PASSWORD_URL}/${token}`,
    });
  }

  return "If this email is registered with us, a reset link is on its way";
};

const resetPassword = async (token, password) => {
  const crypto = require("crypto");
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    resetToken: hashedToken,
    resetTokenExpiresAt: { $gt: Date.now() },
  });

  if (!user) {
    throw new AppError("This reset link is wrong or its time is over, ask for a new one", 400);
  }

  user.password = password;
  user.resetToken = undefined;
  user.resetTokenExpiresAt = undefined;
  user.tokenVersion += 1;
  await user.save();

  return user;
};

const whoAmI = async (id) => {
  const user = await User.findById(id);

  if (!user) {
    throw new AppError("This account is not here any more", 404);
  }

  return user;
};

module.exports = { register, resendOtp, confirmEmail, login, forgotPassword, resetPassword, whoAmI };
