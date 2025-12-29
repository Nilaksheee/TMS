

const router = require("express").Router();
const { authenticate } = require("../middleware/auth.middleware");
const plaza = require("../controllers/plaza.controller");
const { setManagerPin } = require("../controllers/plaza.controller");



// CREATE plaza (Admin only)
router.post("/", authenticate, plaza.create);

// LIST all plazas (Admin + Plaza Manager + Employee)
router.get("/", authenticate, plaza.list);

// UPDATE plaza by ID (Admin only)
router.put("/:id", authenticate, plaza.update);

// DELETE plaza by ID (Admin only)
router.delete("/:id", authenticate, plaza.delete);

// pin generate
router.post("/set-manager-pin", authenticate, setManagerPin);


module.exports = router;




