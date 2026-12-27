const router = require("express").Router();

const customerController = require("./customer.controller");
const validate = require("../../middlewares/validate");
const protectCustomer = require("../../middlewares/customerAuth");
const {
  signup,
  login,
  profile,
  emailOnly,
  newPassword,
} = require("../../validations/customer.validation");

router.post("/signup", validate(signup), customerController.signup);
router.post("/login", validate(login), customerController.login);
router.post("/confirm-email", validate(emailOnly), customerController.confirmEmail);
router.post("/resend-otp", validate(emailOnly), customerController.resendOtp);

// the password reset: ask for a link, then set the new password with the token from that link
router.post("/forgot-password", validate(emailOnly), customerController.forgotPassword);
router.patch("/reset-password/:token", validate(newPassword), customerController.resetPassword);

router.get("/me", protectCustomer, customerController.me);
router.patch("/me", protectCustomer, validate(profile), customerController.updateProfile);
router.post("/logout", protectCustomer, customerController.logout);

module.exports = router;
