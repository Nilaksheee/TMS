// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");

// function ensureDir(dir) {
//   if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
// }

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     let folder = req.uploadFolder; // dynamic folder from route
//     ensureDir(folder);
//     cb(null, folder);
//   },
//   filename: (req, file, cb) => {
//     const ext = path.extname(file.originalname) || ".jpg";
//     cb(null, Date.now() + "_" + Math.floor(Math.random() * 10000) + ext);
//   }
// });

// module.exports = multer({ storage });



const multer = require("multer");
const path = require("path");
const fs = require("fs");

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = req.uploadFolder || "uploads";
    ensureDir(folder);
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, Date.now() + "_" + Math.floor(Math.random() * 10000) + ext);
  }
});

module.exports = multer({ storage });
