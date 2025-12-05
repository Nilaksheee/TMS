// const router = require("express").Router();
// const upload = require("../middleware/upload");
// const { authenticate } = require("../middleware/auth.middleware");
// const c = require("../controllers/employee.controller");

// router.post(
//   "/create",
//   authenticate,
//   (req, res, next) => {
//     req.uploadFolder = "uploads/employees";
//     next();
//   },
//   upload.single("image"),
//   c.create
// );

// module.exports = router;



const router = require("express").Router();
const upload = require("../middleware/upload");
const { authenticate } = require("../middleware/auth.middleware");
const c = require("../controllers/employee.controller");

router.post(
  "/create",
  authenticate,
  (req, res, next) => { req.uploadFolder = "uploads/employees"; next(); },
  upload.single("image"),
  c.create
);

router.get("/", authenticate, c.list);

module.exports = router;
