const yup = require("yup");

const createOrder = yup.object({
  items: yup
    .array()
    .of(
      yup.object({
        product: yup.string().trim().required("Every line needs a product"),
        quantity: yup
          .number()
          .typeError("The quantity must be a number")
          .integer("The quantity must be a whole number")
          .min(1, "The quantity must be at least 1")
          .required("Every line needs a quantity"),
      })
    )
    .min(1, "An order needs at least one item")
    .required("An order needs at least one item"),
  customer: yup
    .object({
      fullName: yup.string().trim().required("Please write the full name"),
      phone: yup.string().trim().required("Please write a phone number"),
      city: yup.string().trim(),
      address: yup.string().trim(),
      notes: yup.string().trim(),
    })
    .required("We need the name and the phone of the customer"),
});

module.exports = { createOrder };
