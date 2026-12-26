const User = require("./user.model");
const ApiFeatures = require("../../utils/apiFeatures");
const AppError = require("../../utils/AppError");

const listUsers = async (queryString) => {
  const features = new ApiFeatures(User.find({ isDeleted: { $ne: true } }), queryString)
    .filter()
    .search()
    .sort()
    .paginate();

  return await features.query;
};

const listDeletedUsers = async () => {
  return await User.find({ isDeleted: true }).sort("-updatedAt");
};

const findUser = async (id) => {
  const user = await User.findOne({ _id: id, isDeleted: { $ne: true } });

  if (!user) {
    throw new AppError("No user with this id is registered with us", 404);
  }

  return user;
};

const removeUser = async (id) => {
  const user = await findUser(id);

  user.isDeleted = true;
  user.tokenVersion += 1; // kill any token this user still has
  await user.save();

  return user;
};

// a few numbers for the dashboard
const userStats = async () => {
  const [total, confirmed, deleted, admins] = await Promise.all([
    User.countDocuments({ isDeleted: { $ne: true } }),
    User.countDocuments({ isDeleted: { $ne: true }, isConfirmed: true }),
    User.countDocuments({ isDeleted: true }),
    User.countDocuments({ isDeleted: { $ne: true }, role: "admin" }),
  ]);

  return { total, confirmed, waitingForOtp: total - confirmed, deleted, admins };
};

module.exports = { listUsers, listDeletedUsers, findUser, removeUser, userStats };
