const yup = require("yup");

const signup = yup.object({
  name: yup.string().trim().required("Please write your name").min(3, "The name needs at least 3 letters"),
  email: yup.string().trim().lowercase().email("This email does not look right").required("The email is required"),
  password: yup
    .string()
    .required("The password is required")
    .min(8, "The password needs at least 8 characters")
    .matches(/[a-zA-Z]/, "The password needs at least one letter")
    .matches(/[0-9]/, "The password needs at least one number"),
});

const login = yup.object({
  email: yup.string().trim().lowercase().email("This email does not look right").required("The email is required"),
  password: yup.string().required("The password is required"),
});

const emailOnly = yup.object({
  email: yup.string().trim().lowercase().email("This email does not look right").required("The email is required"),
});

const confirmEmail = yup.object({
  email: yup.string().trim().lowercase().email("This email does not look right").required("The email is required"),
  otp: yup.string().trim().required("The code we sent you is required").length(6, "The code is 6 digits"),
});

const newPassword = yup.object({
  password: yup
    .string()
    .required("The new password is required")
    .min(8, "The password needs at least 8 characters")
    .matches(/[a-zA-Z]/, "The password needs at least one letter")
    .matches(/[0-9]/, "The password needs at least one number"),
});

module.exports = { signup, login, emailOnly, confirmEmail, newPassword };
