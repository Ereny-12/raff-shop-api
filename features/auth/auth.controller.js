const authService = require("./auth.service");

// POST /api/auth/signup
const signup = async (req, res) => {
  const user = await authService.register(req.body);

  res.status(201).json({
    status: "success",
    message: "Account created, we sent a 6 digit code to your email",
    user,
  });
};

// POST /api/auth/resend-otp
const resendOtp = async (req, res) => {
  await authService.resendOtp(req.body.email);

  res.status(200).json({ status: "success", message: "A new code is on its way to your email" });
};

// POST /api/auth/confirm-email
const confirmEmail = async (req, res) => {
  const user = await authService.confirmEmail(req.body.email, req.body.otp);

  res.status(200).json({ status: "success", message: "Your email is confirmed, you can sign in now", user });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { token, user } = await authService.login(req.body.email, req.body.password);

  res.status(200).json({ status: "success", token, user });
};

// POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  const message = await authService.forgotPassword(req.body.email);

  res.status(200).json({ status: "success", message });
};

// PATCH /api/auth/reset-password/:token
const resetPassword = async (req, res) => {
  const user = await authService.resetPassword(req.params.token, req.body.password);

  res.status(200).json({ status: "success", message: "Your password is changed, sign in with the new one", user });
};

// GET /api/auth/me
const me = async (req, res) => {
  const user = await authService.whoAmI(req.user._id);

  res.status(200).json({ status: "success", user });
};

module.exports = { signup, resendOtp, confirmEmail, login, forgotPassword, resetPassword, me };
