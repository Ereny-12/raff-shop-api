const userService = require("./user.service");

// GET /api/users
const list = async (req, res) => {
  const users = await userService.listUsers(req.query);

  res.status(200).json({ status: "success", results: users.length, users });
};

// GET /api/users/deleted
const listDeleted = async (req, res) => {
  const users = await userService.listDeletedUsers();

  res.status(200).json({ status: "success", results: users.length, users });
};

// GET /api/users/stats
const stats = async (req, res) => {
  const numbers = await userService.userStats();

  res.status(200).json({ status: "success", stats: numbers });
};

// GET /api/users/:id
const read = async (req, res) => {
  const user = await userService.findUser(req.params.id);

  res.status(200).json({ status: "success", user });
};

// DELETE /api/users/:id
const remove = async (req, res) => {
  const user = await userService.removeUser(req.params.id);

  res.status(200).json({ status: "success", message: "User moved to the trash", user });
};

module.exports = { list, listDeleted, stats, read, remove };
