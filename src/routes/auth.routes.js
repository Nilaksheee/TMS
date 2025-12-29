// const router = require("express").Router();
// const controller = require("../controllers/auth.controller");
// const { authenticate } = require("../middleware/auth.middleware");
// import {
//   forgotPassword,
//   resetPassword,
// } from "../controllers/authController.js";

// router.post("/login", controller.login);
// router.post("/refresh", controller.refresh);
// router.post("/logout", controller.logout);
// router.get("/me", authenticate, controller.me);
// router.post("/forgot-password", forgotPassword);
// router.post("/reset-password", resetPassword);

// module.exports = router;

const router = require("express").Router();
const controller = require("../controllers/auth.controller");
const { authenticate } = require("../middleware/auth.middleware");

/* ================= AUTH ROUTES ================= */

router.post("/login", controller.login);
router.post("/refresh", controller.refresh);
router.post("/logout", controller.logout);
router.get("/me", authenticate, controller.me);

/* ===== FORGOT / RESET PASSWORD ===== */
router.post("/forgot-password", controller.forgotPassword);
router.post("/reset-password", controller.resetPassword);

module.exports = router;



