


// src/routes/user.routes.js
const router = require("express").Router();
const { authenticate } = require("../middleware/auth.middleware");
const c = require("../controllers/user.controller");
const setFolder = require("../middleware/setFolder"); 
const upload = require("../middleware/upload");


router.post(
  "/:id/photo",
  authenticate,
  setFolder("uploads/users"), 
  upload.single("image"),
  c.uploadUserPhoto
);


// Single endpoint for admin (plaza_manager) and plaza_manager (employee)
router.post("/register", authenticate, c.createUser);

// Employee list route
router.get("/employees", authenticate, c.getEmployees);


router.put("/update/:id", authenticate, c.updateUser);
router.delete("/delete/:id", authenticate, c.deleteUser);

module.exports = router;

