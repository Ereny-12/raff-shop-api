const yup = require("yup");

const login = yup.object({
  email: yup.string().trim().lowercase().email("This email does not look right").required("The email is required"),
  password: yup.string().required("The password is required"),
});

module.exports = { login };
