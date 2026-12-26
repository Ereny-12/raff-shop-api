const yup = require("yup");

const createProduct = yup.object({
  name: yup
    .string()
    .trim()
    .required("The product name is required")
    .min(3, "The product name needs at least 3 letters")
    .max(80, "The product name is too long"),
  price: yup
    .number()
    .typeError("The price must be a number")
    .required("The product price is required")
    .positive("The price must be a positive number"),
  description: yup.string().trim().max(500, "The description is too long"),
  category: yup.string().trim(),
  stock: yup
    .number()
    .typeError("The stock must be a number")
    .integer("The stock must be a whole number")
    .min(0, "The stock can not be negative"),
});

const updateProduct = yup.object({
  name: yup.string().trim().min(3, "The product name needs at least 3 letters").max(80, "The product name is too long"),
  price: yup.number().typeError("The price must be a number").positive("The price must be a positive number"),
  description: yup.string().trim().max(500, "The description is too long"),
  category: yup.string().trim(),
  stock: yup
    .number()
    .typeError("The stock must be a number")
    .integer("The stock must be a whole number")
    .min(0, "The stock can not be negative"),
});

module.exports = { createProduct, updateProduct };
