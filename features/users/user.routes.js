const router = require("express").Router();

const userController = require("./user.controller");
const protect = require("../../middlewares/auth");

// static routes first, dynamic routes after them
router.get("/stats", protect, userController.stats);
router.get("/deleted", protect, userController.listDeleted);

router.route("/").get(protect, userController.list);

router.route("/:id").get(protect, userController.read).delete(protect, userController.remove);

module.exports = router;
