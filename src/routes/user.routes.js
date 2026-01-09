const router = require("express").Router();

const { authenticate } = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/adminOnly");

const c = require("../controllers/user.controller");

const setFolder = require("../middleware/setFolder");
const upload = require("../middleware/upload");

/* ================= UPLOAD USER PHOTO ================= */
router.post(
  "/:id/photo",
  authenticate,
  setFolder("uploads/users"),
  upload.single("image"),
  c.uploadUserPhoto
);

/* ================= REGISTER USER ================= */
// Admin / Plaza Manager
router.post("/register", authenticate, c.createUser);

/* ================= LIST EMPLOYEES ================= */
//  Admin + Plaza Manager
router.get("/employees", authenticate, c.listEmployees);

/* ================= UPDATE USER ================= */
// Admin / Plaza Manager
router.put("/update/:id", authenticate, c.updateUser);

/* ================= TOGGLE ACTIVE / INACTIVE ================= */
//  Admin only
router.patch("/:id/status", authenticate, adminOnly, c.toggleStatus);

module.exports = router;
