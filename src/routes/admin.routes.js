const express = require("express");
const router = express.Router();

const { authenticate } = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const adminController = require("../controllers/admin.controller");

router.get(
  "/plaza-managers",
  authenticate,
  adminOnly,
  adminController.getPlazaManagerList
);

module.exports = router;
