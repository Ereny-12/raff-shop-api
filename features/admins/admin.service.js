const Admin = require("./admin.model");
const AppError = require("../../utils/AppError");
const signToken = require("../../utils/signToken");

const login = async (email, password) => {
  const admin = await Admin.findOne({ email }).select("+password");

  if (!admin) {
    throw new AppError("The email or the password is wrong", 401);
  }

  const correctPassword = await admin.verifyPassword(password);

  if (!correctPassword) {
    throw new AppError("The email or the password is wrong", 401);
  }

  admin.lastLoginAt = new Date();
  await admin.save({ validateBeforeSave: false });

  return { token: signToken(admin, admin.role), admin };
};

const whoAmI = async (id) => {
  const admin = await Admin.findById(id);

  if (!admin) {
    throw new AppError("This account is not here any more", 404);
  }

  return admin;
};

module.exports = { login, whoAmI };
