const mongoose = require("mongoose");
const slugify = require("slugify");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "A product must have a name"],
      trim: true,
      minlength: [3, "The product name can not be shorter than 3 letters"],
      maxlength: [80, "The product name can not be longer than 80 letters"],
      unique: true,
    },
    slug: {
      type: String,
      unique: true,
    },
    price: {
      type: Number,
      required: [true, "A product must have a price"],
      min: [1, "The price can not be zero or negative"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "The description can not be longer than 500 letters"],
    },
    category: {
      type: String,
      trim: true,
      default: "general",
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "The stock can not be a negative number"],
    },
    image: {
      url: { type: String, required: [true, "A product must have an image url"] },
      publicId: { type: String, required: [true, "A product must have a cloudinary public id"] },
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// before saving: build the slug from the name
productSchema.pre("save", function () {
  if (this.isModified("name")) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
});

// before any find: hide the products that are in the trash
productSchema.pre(/^find/, function () {
  this.find({ isDeleted: { $ne: true } });
});

// before updating: keep the slug in sync with the new name
productSchema.pre("findOneAndUpdate", function () {
  const changes = this.getUpdate();

  if (changes && changes.name) {
    this.set({ slug: slugify(changes.name, { lower: true, strict: true }) });
  }
});

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
