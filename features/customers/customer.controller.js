const customerService = require("./customer.service");

// POST /api/customers/signup
const signup = async (req, res) => {
  const customer = await customerService.register(req.body);

  res.status(201).json({ status: "success", message: "Account created", user: customer.toSafeJSON() });
};

// POST /api/customers/login
const login = async (req, res) => {
  const { token, customer } = await customerService.login(req.body.email, req.body.password);

  res.status(200).json({ status: "success", token, user: customer.toSafeJSON() });
};

// GET /api/customers/me
const me = async (req, res) => {
  const customer = await customerService.whoAmI(req.customer._id);

  res.status(200).json({ status: "success", user: customer.toSafeJSON() });
};

// PATCH /api/customers/me
const updateProfile = async (req, res) => {
  const customer = await customerService.editName(req.customer, req.body.name);

  res.status(200).json({ status: "success", message: "Profile updated", user: customer.toSafeJSON() });
};

// POST /api/customers/confirm-email
// the storefront keeps an old confirm step in its screen, the account is already ready
const confirmEmail = async (req, res) => {
  res.status(200).json({ status: "success", message: "Your account is ready, you can sign in now" });
};

// POST /api/customers/resend-otp
const resendOtp = async (req, res) => {
  res.status(200).json({ status: "success", message: "No code is needed, you can sign in now" });
};

// POST /api/customers/forgot-password
const forgotPassword = async (req, res) => {
  const message = await customerService.forgotPassword(req.body.email);

  res.status(200).json({ status: "success", message });
};

// PATCH /api/customers/reset-password/:token
const resetPassword = async (req, res) => {
  const customer = await customerService.resetPassword(req.params.token, req.body.password);

  res.status(200).json({ status: "success", message: "Your password is changed, sign in with the new one", user: customer.toSafeJSON() });
};

// POST /api/customers/logout
const logout = async (req, res) => {
  res.status(200).json({ status: "success", message: "Signed out" });
};

module.exports = {
  signup,
  login,
  me,
  updateProfile,
  confirmEmail,
  resendOtp,
  forgotPassword,
  resetPassword,
  logout,
};
