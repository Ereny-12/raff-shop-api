const router = require("express").Router();

const authController = require("./auth.controller");
const validate = require("../../middlewares/validate");
const protect = require("../../middlewares/auth");
const {
  signup,
  login,
  emailOnly,
  confirmEmail,
  newPassword,
} = require("../../validations/auth.validation");

router.post("/signup", validate(signup), authController.signup);
router.post("/resend-otp", validate(emailOnly), authController.resendOtp);
router.post("/confirm-email", validate(confirmEmail), authController.confirmEmail);
router.post("/login", validate(login), authController.login);
router.post("/forgot-password", validate(emailOnly), authController.forgotPassword);
router.patch("/reset-password/:token", validate(newPassword), authController.resetPassword);

router.get("/me", protect, authController.me);

module.exports = router;
