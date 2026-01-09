

const router = require("express").Router();
const { authenticate } = require("../middleware/auth.middleware");
const upload = require("../middleware/upload");
const setFolder = require("../middleware/setFolder");
const c = require("../controllers/attendance.controller");

// FACE CHECKIN
router.post(
  "/mark",
  authenticate,
  setFolder("uploads/attendance"),
  upload.single("image"),
  c.markAttendance
);

// MANUAL MARK (ADMIN / MANAGER)
router.post("/mark/admin", authenticate, c.markAttendanceByAdmin);

// EMPLOYEE → OWN ATTENDANCE
router.get("/me", authenticate, c.me);

// ADMIN / MANAGER → ALL ATTENDANCE
router.get("/all", authenticate, c.allAttendance);

// ADMIN / MANAGER → MONTHLY PDF
router.get("/download-pdf", authenticate, c.downloadAttendancePDF);

module.exports = router;
