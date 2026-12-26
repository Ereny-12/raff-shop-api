const router = require("express").Router();

const productController = require("./product.controller");
const validate = require("../../middlewares/validate");
const protect = require("../../middlewares/auth");
const upload = require("../../config/upload");
const { createProduct, updateProduct } = require("../../validations/product.validation");

router
  .route("/")
  .get(productController.list)
  .post(protect, upload.single("image"), validate(createProduct), productController.create);

router
  .route("/:key")
  .get(productController.read)
  .patch(protect, validate(updateProduct), productController.update)
  .delete(protect, productController.remove);

module.exports = router;
