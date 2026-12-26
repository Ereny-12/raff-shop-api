const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

// one row for every admin who may open the dashboard
const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Every admin needs a name"],
      trim: true,
      maxlength: [80, "The name is too long"],
    },
    email: {
      type: String,
      required: [true, "Every admin needs an email"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Every admin needs a password"],
      minlength: [8, "The password can not be shorter than 8 characters"],
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "superadmin"],
      default: "admin",
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

adminSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

adminSchema.methods.verifyPassword = async function (typedPassword) {
  return await bcrypt.compare(typedPassword, this.password);
};

adminSchema.methods.toSafeJSON = function () {
  return {
    id: String(this._id),
    name: this.name,
    email: this.email,
    role: this.role,
    lastLoginAt: this.lastLoginAt,
  };
};

const Admin = mongoose.model("Admin", adminSchema);

module.exports = Admin;
