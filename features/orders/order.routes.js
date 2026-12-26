const router = require("express").Router();

const orderController = require("./order.controller");
const validate = require("../../middlewares/validate");
const { createOrder } = require("../../validations/order.validation");

router.post("/", validate(createOrder), orderController.create);
router.get("/:id", orderController.read);

module.exports = router;
