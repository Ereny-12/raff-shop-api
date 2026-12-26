const adminService = require("./admin.service");
const activityService = require("../activity/activity.service");

// POST /api/admin/auth/login
const login = async (req, res) => {
  const { token, admin } = await adminService.login(req.body.email, req.body.password);

  // one row in the activity log for every sign in
  await activityService.record({
    actor: admin,
    action: "login",
    entity: "admin",
    entityId: admin._id,
    label: admin.email,
    req,
  });

  res.status(200).json({ status: "success", token, admin: admin.toSafeJSON() });
};

// GET /api/admin/auth/me
const me = async (req, res) => {
  const admin = await adminService.whoAmI(req.admin._id);

  res.status(200).json({ status: "success", admin: admin.toSafeJSON() });
};

// POST /api/admin/auth/logout
const logout = async (req, res) => {
  res.status(200).json({ status: "success", message: "Signed out" });
};

module.exports = { login, me, logout };
