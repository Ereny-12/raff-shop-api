const router = require("express").Router();

const Product = require("./product.model");
const AppError = require("../../utils/AppError");
const escapeRegex = require("../../utils/escapeRegex");
const activityService = require("../activity/activity.service");
const { toAdminProduct } = require("../../utils/serializers");

// the fields an admin may change, anything else in the body is ignored
const EDITABLE_FIELDS = ["name", "price", "description", "category", "stock", "image.url"];

const readPrice = (value) => {
  const price = Number(value);

  if (!Number.isFinite(price) || price < 0) {
    throw new AppError("The price must be zero or more", 400);
  }

  return price;
};

const readStock = (value) => {
  const stock = Number(value);

  if (!Number.isFinite(stock) || stock < 0) {
    throw new AppError("The stock must be zero or more", 400);
  }

  return stock;
};

// GET /api/admin/products
const list = async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

  const filter = {};

  if (req.query.includeDeleted !== "true") {
    filter.isDeleted = false;
  }

  if (req.query.category) {
    filter.category = String(req.query.category).toLowerCase();
  }

  if (req.query.search && String(req.query.search).trim()) {
    const term = new RegExp(escapeRegex(String(req.query.search).trim()), "i");
    filter.$or = [{ name: term }, { description: term }, { slug: term }];
  }

  const [products, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    status: "success",
    results: products.length,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    products: products.map(toAdminProduct),
  });
};

// GET /api/admin/products/:id
const read = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new AppError("There is no product with this id", 404);
  }

  res.status(200).json({ status: "success", product: toAdminProduct(product) });
};

// POST /api/admin/products
const create = async (req, res) => {
  const body = req.body || {};

  if (!body.name || String(body.name).trim().length < 2) {
    throw new AppError("The product name is required", 400);
  }

  const product = new Product({
    name: String(body.name).trim(),
    price: readPrice(body.price),
    description: body.description ? String(body.description).trim() : "",
    category: body.category ? String(body.category).trim().toLowerCase() : "general",
    stock: body.stock === undefined ? 0 : readStock(body.stock),
    image: { url: body.imageUrl ? String(body.imageUrl).trim() : "", publicId: "" },
  });

  // the dashboard may save a product before a picture is uploaded, so the
  // required image fields are checked here and not by the schema
  await product.save({ validateBeforeSave: false });

  await activityService.record({
    actor: req.admin,
    action: "create",
    entity: "product",
    entityId: product._id,
    label: product.name,
    changes: [
      { field: "price", from: null, to: product.price },
      { field: "stock", from: null, to: product.stock },
    ],
    req,
  });

  res.status(201).json({ status: "success", message: "Product created", product: toAdminProduct(product) });
};

// PATCH /api/admin/products/:id
const update = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product || product.isDeleted) {
    throw new AppError("There is no product with this id to update", 404);
  }

  const before = product.toObject();
  const body = req.body || {};

  if (body.name !== undefined) {
    if (String(body.name).trim().length < 2) {
      throw new AppError("The product name is required", 400);
    }
    product.name = String(body.name).trim();
  }

  if (body.price !== undefined) {
    product.price = readPrice(body.price);
  }

  if (body.description !== undefined) {
    product.description = String(body.description).trim();
  }

  if (body.category !== undefined) {
    product.category = String(body.category).trim().toLowerCase() || "general";
  }

  if (body.stock !== undefined) {
    product.stock = readStock(body.stock);
  }

  if (body.imageUrl !== undefined) {
    product.image = { url: String(body.imageUrl).trim(), publicId: product.image ? product.image.publicId : "" };
  }

  const changes = activityService.diffFields(before, product.toObject(), EDITABLE_FIELDS);

  await product.save({ validateBeforeSave: false });

  await activityService.record({
    actor: req.admin,
    action: "update",
    entity: "product",
    entityId: product._id,
    label: product.name,
    changes,
    req,
  });

  res.status(200).json({ status: "success", message: "Product updated", product: toAdminProduct(product), changes });
};

// DELETE /api/admin/products/:id, a soft delete so the order history stays whole
const remove = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product || product.isDeleted) {
    throw new AppError("There is no product with this id to delete", 404);
  }

  product.isDeleted = true;
  await product.save({ validateBeforeSave: false });

  await activityService.record({
    actor: req.admin,
    action: "delete",
    entity: "product",
    entityId: product._id,
    label: product.name,
    changes: [{ field: "isDeleted", from: false, to: true }],
    req,
  });

  res.status(200).json({ status: "success", message: "Product deleted", id: String(product._id) });
};

router.get("/", list);
router.post("/", create);
router.get("/:id", read);
router.patch("/:id", update);
router.delete("/:id", remove);

module.exports = router;
