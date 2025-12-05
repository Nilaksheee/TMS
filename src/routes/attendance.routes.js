const router = require("express").Router();
const upload = require("../middleware/upload");
const { authenticate } = require("../middleware/auth.middleware");
const c = require("../controllers/attendance.controller");

router.post(
  "/face-checkin",
  authenticate,
  (req, res, next) => { req.uploadFolder = "uploads/attendance"; next(); },
  upload.single("image"),
  c.faceCheckin
);

router.post("/manual", authenticate, c.manual);
router.get("/me", authenticate, c.me);

module.exports = router;
