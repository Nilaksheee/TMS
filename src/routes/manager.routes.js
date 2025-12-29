const router = require("express").Router();
const { authenticate } = require("../middleware/auth.middleware");
const { verifyManagerPin } = require("../controllers/manager.controller");

router.post("/verify-pin", authenticate, verifyManagerPin);

module.exports = router;
