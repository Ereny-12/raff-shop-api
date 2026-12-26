const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

const cloudinary = require("./cloudinary");
const AppError = require("../utils/AppError");

// multer sends the file to cloudinary and gives us back the url and the public id
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "shop-api/products",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 900, height: 900, crop: "limit", quality: "auto" }],
    public_id: (req, file) => {
      const nameWithoutExtension = file.originalname.split(".")[0];
      return `${Date.now()}-${nameWithoutExtension}`;
    },
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 }, // 3 MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new AppError("Only image files are accepted here", 400), false);
    }

    cb(null, true);
  },
});

module.exports = upload;
