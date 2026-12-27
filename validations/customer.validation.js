const yup = require("yup");

const passwordRule = yup
  .string()
  .required("The password is required")
  .min(8, "The password needs at least 8 characters")
  .matches(/[a-zA-Z]/, "The password needs at least one letter")
  .matches(/[0-9]/, "The password needs at least one number");

const signup = yup.object({
  name: yup.string().trim().required("Please write your name").min(3, "The name needs at least 3 letters"),
  email: yup.string().trim().lowercase().email("This email does not look right").required("The email is required"),
  password: passwordRule,
});

const login = yup.object({
  email: yup.string().trim().lowercase().email("This email does not look right").required("The email is required"),
  password: yup.string().required("The password is required"),
});

const profile = yup.object({
  name: yup.string().trim().required("Please write your name").min(3, "The name needs at least 3 letters"),
});

const emailOnly = yup.object({
  email: yup.string().trim().lowercase().email("This email does not look right").required("The email is required"),
});

// the same rules as her auth schema, so a reset password is as strong as a new one
const newPassword = yup.object({
  password: yup
    .string()
    .required("The new password is required")
    .min(8, "The password needs at least 8 characters")
    .matches(/[a-zA-Z]/, "The password needs at least one letter")
    .matches(/[0-9]/, "The password needs at least one number"),
});

module.exports = { signup, login, profile, emailOnly, newPassword };
