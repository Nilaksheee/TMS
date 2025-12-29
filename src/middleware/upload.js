

const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const allowedExt = [".jpg", ".jpeg", ".png", ".webp"];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = req.uploadFolder || "uploads";

    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }

    cb(null, folder);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    // Validate extension
    if (!allowedExt.includes(ext)) {
      return cb(new Error("Only image files are allowed"), false);
    }

    // Safer filename
    const randomName = crypto.randomBytes(16).toString("hex");

    cb(null, `${Date.now()}_${randomName}${ext}`);
  }
});

module.exports = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB
});
