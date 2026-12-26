const productService = require("./product.service");

// GET /api/products
const list = async (req, res) => {
  const products = await productService.listProducts(req.query);

  res.status(200).json({ status: "success", results: products.length, products });
};

// GET /api/products/:key
const read = async (req, res) => {
  const product = await productService.readProduct(req.params.key);

  res.status(200).json({ status: "success", product });
};

// POST /api/products
const create = async (req, res) => {
  const product = await productService.addProduct(req.body, req.file);

  res.status(201).json({ status: "success", message: "Product created", product });
};

// PATCH /api/products/:key
const update = async (req, res) => {
  const product = await productService.editProduct(req.params.key, req.body);

  res.status(200).json({ status: "success", message: "Product updated", product });
};

// DELETE /api/products/:key
const remove = async (req, res) => {
  const product = await productService.removeProduct(req.params.key);

  res.status(200).json({ status: "success", message: "Product moved to the trash", product });
};

module.exports = { list, read, create, update, remove };
