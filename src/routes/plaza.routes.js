// const router = require("express").Router();
// const { authenticate } = require("../middleware/auth.middleware");
// // const c = require("../controllers/plaza.controller");

// // router.post("/", authenticate, c.create);
// // router.get("/", authenticate, c.list);

// module.exports = router;




const router = require("express").Router();
const { authenticate } = require("../middleware/auth.middleware");
const plaza = require("../controllers/plaza.controller");

// ➤ Create Plaza (Admin only)
router.post("/", authenticate, plaza.create);

// ➤ Get All Plazas (Admin + Manager + Employee allowed)
router.get("/", authenticate, plaza.list);

module.exports = router;
