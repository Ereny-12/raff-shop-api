const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Every user needs a name"],
      trim: true,
      minlength: [3, "The name can not be shorter than 3 letters"],
    },
    email: {
      type: String,
      required: [true, "Every user needs an email"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Every user needs a password"],
      minlength: [8, "The password can not be shorter than 8 characters"],
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    isConfirmed: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    otp: String,
    otpExpiresAt: Date,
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
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// compare what the user typed with the hashed password in the database
userSchema.methods.verifyPassword = async function (typedPassword) {
  return await bcrypt.compare(typedPassword, this.password);
};

// a 6 digit code from crypto, valid for 10 minutes
userSchema.methods.createOtp = function () {
  const code = crypto.randomInt(100000, 999999).toString();

  this.otp = code;
  this.otpExpiresAt = Date.now() + 10 * 60 * 1000;

  return code;
};

// a random token for the reset link, we store it hashed
userSchema.methods.createResetToken = function () {
  const token = crypto.randomBytes(32).toString("hex");

  this.resetToken = crypto.createHash("sha256").update(token).digest("hex");
  this.resetTokenExpiresAt = Date.now() + 15 * 60 * 1000;

  return token;
};

// never send the password or the codes back to the client
userSchema.set("toJSON", {
  transform: (document, returned) => {
    delete returned.password;
    delete returned.otp;
    delete returned.otpExpiresAt;
    delete returned.resetToken;
    delete returned.resetTokenExpiresAt;
    delete returned.__v;
    return returned;
  },
});

const User = mongoose.model("User", userSchema);

module.exports = User;
