// const router = require("express").Router();
// const { authenticate } = require("../middleware/auth.middleware");
// const c = require("../controllers/user.controller");

// router.post("/admin-create-manager", authenticate, c.createManager);
// router.post("/create-employee-user", authenticate, c.createEmployeeUser);

// module.exports = router;


// src/routes/user.routes.js
const router = require("express").Router();
const { authenticate } = require("../middleware/auth.middleware");
const c = require("../controllers/user.controller");

//  Admin can create Plaza Manager
router.post("/admin-create-manager", authenticate, c.createManager);

//  Admin OR Plaza Manager can register Employee
router.post("/register", authenticate, c.createEmployeeUser);

module.exports = router;

