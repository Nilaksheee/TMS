



const attendanceService = require("../services/attendance.service");
const pool = require("../config/db");

const {
  getAttendanceForAdmin,
  getAttendanceForPlaza,
} = require("../services/attendance.pdf.service");

const { generateAttendancePDF } = require("../utils/pdfGenerator");


/* ================= MARK ATTENDANCE ================= */

exports.markAttendance = async (req, res) => {
  try {
    const { employee_id, plaza_id, latitude, longitude } = req.body;

    if (!employee_id || !plaza_id) {
      return res.status(400).json({
        status: false,
        message: "employee_id and plaza_id are required",
      });
    }

    const imagePath = req.file
      ? req.file.path.replace(/\\/g, "/")
      : null;

    const result = await attendanceService.markAttendance(
      Number(employee_id),
      Number(plaza_id),
      imagePath,
      latitude ? Number(latitude) : null,
      longitude ? Number(longitude) : null
    );

    console.log("IMAGE SENT TO UI =>", result.data?.image_path);

    return res.json(result);
  } catch (err) {
    console.error("MARK ERROR:", err);
    return res.status(500).json({
      status: false,
      message: "Attendance failed",
    });
  }
};


/* ================= MANUAL MARK ================= */

exports.markAttendanceByAdmin = async (req, res) => {
  try {
    const user = req.user;
    const { user_id, plaza_id, action } = req.body;

    if (!user_id || !plaza_id || !action) {
      return res.status(400).json({
        status: false,
        message: "user_id, plaza_id and action required",
      });
    }

    if (!["checkin", "checkout"].includes(action)) {
      return res.status(400).json({
        status: false,
        message: "Invalid action",
      });
    }

    if (user.role === "employee" && user.id !== Number(user_id)) {
      return res.status(403).json({
        status: false,
        message: "Not allowed",
      });
    }

    const result = await attendanceService.manualMark(
      Number(user_id),
      Number(plaza_id),
      new Date(),
      null,
      null,
      action
    );

    return res.json(result);
  } catch (err) {
    console.error("MANUAL ERROR:", err);
    return res.status(500).json({
      status: false,
      message: "Manual attendance failed",
    });
  }
};

/* ================= MY ATTENDANCE ================= */

exports.me = async (req, res) => {
  try {
    const user = req.user;

    if (user.role !== "employee") {
      return res.status(403).json({
        status: false,
        message: "Only employee allowed",
      });
    }

    const rows = await attendanceService.getAttendanceForUser(
      user.id,
      "1970-01-01",
      "2099-12-31"
    );

    return res.json({ status: true, data: rows });
  } catch (err) {
    console.error("ME ERROR:", err);
    return res.status(500).json({
      status: false,
      message: "Fetch failed",
    });
  }
};

/* ================= ALL ATTENDANCE ================= */

exports.allAttendance = async (req, res) => {
  try {
    const user = req.user;

    if (!["admin", "plaza_manager"].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const data = await attendanceService.getAllAttendance(
      user.role === "plaza_manager" ? user.plaza_id : null,
      "1970-01-01",
      "2099-12-31"
    );

    return res.json({ success: true, data });
  } catch (err) {
    console.error("ALL ERROR:", err);
    return res.status(500).json({
      success: false,
      message: "Failed",
    });
  }
};

/* ================= DOWNLOAD PDF (FINAL) ================= */

exports.downloadAttendancePDF = async (req, res) => {
  try {
    const { month, year } = req.query;
    const { role, plaza_id } = req.user;

    if (!month || !year) {
      return res.status(400).json({
        success: false,
        message: "Month and year required",
      });
    }

    let data = [];

    if (role === "admin") {
      data = await getAttendanceForAdmin(month, year);
    } else if (role === "plaza_manager") {
      data = await getAttendanceForPlaza(plaza_id, month, year);
    } else {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const pdfBuffer = await generateAttendancePDF({
      role,
      month,
      year,
      data,
    });

   
    return res.json({
      success: true,
      data: pdfBuffer.toString("base64"),
    });

  } catch (err) {
    console.error("PDF ERROR:", err);
    return res.status(500).json({
      success: false,
      message: "PDF generation failed",
    });
  }
};
