const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

// one row for every shopper who signs in on the storefront
const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Every customer needs a name"],
      trim: true,
      minlength: [3, "The name can not be shorter than 3 letters"],
    },
    email: {
      type: String,
      required: [true, "Every customer needs an email"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Every customer needs a password"],
      minlength: [8, "The password can not be shorter than 8 characters"],
      select: false,
    },
    role: {
      type: String,
      enum: ["customer"],
      default: "customer",
    },
    isConfirmed: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    resetToken: String,
    resetTokenExpiresAt: Date,
    // every time the password changes this number goes up, and all old tokens die
    tokenVersion: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// hash the password before saving, only when it is new or changed
customerSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// compare what the shopper typed with the hash in the database
customerSchema.methods.verifyPassword = async function (typedPassword) {
  return await bcrypt.compare(typedPassword, this.password);
};

// a random token for the reset link, we store it hashed
customerSchema.methods.createResetToken = function () {
  const token = crypto.randomBytes(32).toString("hex");

  this.resetToken = crypto.createHash("sha256").update(token).digest("hex");
  this.resetTokenExpiresAt = Date.now() + 15 * 60 * 1000;

  return token;
};

// the exact shape the storefront reads, never the password
customerSchema.methods.toSafeJSON = function () {
  return {
    _id: String(this._id),
    id: String(this._id),
    name: this.name,
    email: this.email,
    role: "user",
    isConfirmed: this.isConfirmed !== false,
  };
};

const Customer = mongoose.model("Customer", customerSchema);

module.exports = Customer;
