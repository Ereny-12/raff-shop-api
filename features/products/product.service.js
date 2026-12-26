const mongoose = require("mongoose");

const Product = require("./product.model");
const ApiFeatures = require("../../utils/apiFeatures");
const AppError = require("../../utils/AppError");
const cloudinary = require("../../config/cloudinary");

// the id can be a Mongo id or a slug, both are accepted
const buildLookup = (key) => {
  return mongoose.isValidObjectId(key) ? { _id: key } : { slug: key };
};

const listProducts = async (queryString) => {
  const features = new ApiFeatures(Product.find(), queryString)
    .filter()
    .search()
    .sort()
    .limitFields()
    .paginate();

  const products = await features.query;
  return products;
};

const readProduct = async (key) => {
  const product = await Product.findOne(buildLookup(key));

  if (!product) {
    throw new AppError("No product matches this id or this name", 404);
  }

  return product;
};

const addProduct = async (payload, uploadedFile) => {
  if (!uploadedFile) {
    throw new AppError("Please attach an image before saving the product", 400);
  }

  const product = await Product.create({
    ...payload,
    image: {
      url: uploadedFile.path,
      publicId: uploadedFile.filename,
    },
  });

  return product;
};

const editProduct = async (key, changes) => {
  const product = await Product.findOneAndUpdate(buildLookup(key), changes, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    throw new AppError("There is no product with this id to update", 404);
  }

  return product;
};

const removeProduct = async (key) => {
  const product = await Product.findOne(buildLookup(key));

  if (!product) {
    throw new AppError("There is no product with this id to delete", 404);
  }

  // soft delete: the document stays, but nobody can see it any more
  product.isDeleted = true;
  await product.save();

  // the image itself is not needed any more, remove it from cloudinary too
  if (product.image && product.image.publicId) {
    await cloudinary.uploader.destroy(product.image.publicId);
  }

  return product;
};

module.exports = { listProducts, readProduct, addProduct, editProduct, removeProduct };
