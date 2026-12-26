const router = require("express").Router();

const adminController = require("./admin.controller");
const validate = require("../../middlewares/validate");
const protectAdmin = require("../../middlewares/adminAuth");
const { login } = require("../../validations/admin.validation");

router.post("/login", validate(login), adminController.login);
router.get("/me", protectAdmin, adminController.me);
router.post("/logout", protectAdmin, adminController.logout);

module.exports = router;
