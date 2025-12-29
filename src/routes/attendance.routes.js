// const router = require("express").Router();
// const { authenticate } = require("../middleware/auth.middleware");
// const upload = require("../middleware/upload");
// const setAttendanceFolder = require("../middleware/attendanceFolder");
// const c = require("../controllers/attendance.controller");
// const setFolder = require("../middleware/setFolder");


// // FACE CHECKIN (Simple Mark Attendance with Image)
// router.post(
//   "/mark",
//   authenticate,
//   setFolder("uploads/attendance"),
//   upload.single("image"),
//   c.markAttendance
// );



// // MANUAL MARK (By Admin/Manager, No Image Required)
// router.post("/mark/admin", authenticate, c.markAttendanceByAdmin);

// // EMPLOYEE VIEW OWN ATTENDANCE
// router.get("/me", authenticate, c.me);

// // NEW
// router.get("/all", authenticate, c.allAttendance);

// // GET EMPLOYEE ATTENDANCE (JSON)
// router.get(
//   "/download-history",
//   authenticate,
//   c.downloadAttendanceHistoryJSON
// );




// module.exports = router;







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

// MANUAL MARK
router.post("/mark/admin", authenticate, c.markAttendanceByAdmin);

// EMPLOYEE → OWN ATTENDANCE
router.get("/me", authenticate, c.me);

// ADMIN / MANAGER → ATTENDANCE LIST
router.get("/all", authenticate, c.allAttendance);

// EMPLOYEE-WISE JSON (Admin / Manager)
router.get(
  "/download-history",
  authenticate,
  c.downloadAttendanceHistoryJSON
);

// NEW → MONTHLY PDF (ADMIN / MANAGER)
router.get(
  "/download-pdf",
  authenticate,
  c.downloadAttendancePDF
);

module.exports = router;

