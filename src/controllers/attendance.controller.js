const attendanceService = require("../services/attendance.service");
// const faceService = require("../services/face.service");
const PDFDocument = require("pdfkit");
const pool = require("../config/db");




exports.markAttendance = async (req, res) => {
  try {
    const user = req.user; // logged-in user
    const plazaId = user.plaza_id;

    if (!plazaId) {
      return res.status(400).json({
        status: false,
        message: "User plaza not assigned",
      });
    }

    const {
      action,
      employee_id,   // optional (kiosk mode)
      capture_time,
      latitude,
      longitude,
    } = req.body;

    // ✅ ACTION VALIDATION
    if (!action || !["checkin", "checkout"].includes(action)) {
      return res.status(400).json({
        status: false,
        message: "action must be 'checkin' or 'checkout'",
      });
    }

    //  IMAGE REQUIRED
    if (!req.file) {
      return res.status(400).json({
        status: false,
        message: "Image is required",
      });
    }

    //  ROLE-BASED EMPLOYEE SELECTION (KIOSK LOGIC)
    let attendanceUserId = user.id;

    if (
      (user.role === "admin" || user.role === "plaza_manager") &&
      employee_id
    ) {
      attendanceUserId = Number(employee_id);
    }

    //  EMPLOYEE CANNOT MARK OTHERS
    if (user.role === "employee" && employee_id) {
      return res.status(403).json({
        status: false,
        message: "Employees cannot mark other employees attendance",
      });
    }

    //  FIX: MySQL DATETIME FORMAT
    const captureTime = capture_time
      ? new Date(capture_time)
          .toISOString()
          .slice(0, 19)
          .replace("T", " ")
      : new Date().toISOString().slice(0, 19).replace("T", " ");

    const imagePath = req.file.path;

    const result = await attendanceService.markAttendance(
      attendanceUserId,        // employee whose attendance is marked
      plazaId,
      imagePath,
      captureTime,
      latitude ? Number(latitude) : null,
      longitude ? Number(longitude) : null,
      action
    );

    return res.json({
      status: true,
      data: result,
    });
  } catch (error) {
    console.error("MARK ATTENDANCE ERROR ===>", error);
    return res.status(500).json({
      status: false,
      message: error.message || "Could not mark attendance",
    });
  }
};





/* ======================= MANUAL MARK ============================ */


exports.markAttendanceByAdmin = async (req, res) => {
  try {
    const user = req.user; // logged in user (admin/manager/employee)

    const { user_id, plaza_id, action, capture_time, latitude, longitude } = req.body;
    const time = capture_time || new Date();

    // Validate required fields
    if (!user_id || !plaza_id || !action) {
      return res.status(400).json({
        status: false,
        message: "user_id, plaza_id and action are required"
      });
    }

    // Only checkin or checkout allowed
    if (!["checkin", "checkout"].includes(action)) {
      return res.status(400).json({
        status: false,
        message: "action must be 'checkin' or 'checkout'"
      });
    }

    // Prevent employees from marking other employees attendance
    if (user.role === "employee" && user.id !== Number(user_id)) {
      return res.status(403).json({
        status: false,
        message: "Employees can only mark their own attendance"
      });
    }

    
    // Call service
    const result = await attendanceService.manualMark(
      Number(user_id),
      Number(plaza_id),
      time,
      latitude ? Number(latitude) : null,
      longitude ? Number(longitude) : null,
      action
    );

    return res.json(result);

  } catch (e) {
    console.error("MANUAL ERROR ===>", e);
    return res.status(500).json({
      status: false,
      message: "Could not mark attendance"
    });
  }
};



/* ======================= MY ATTENDANCE HISTROY EMPLOYEE CAN SEE OWN ATTENDANCEHISTORY ============================ */

exports.me = async (req, res) => {
  try {
    const user = req.user;
    if (user.role !== "employee") {
      return res.status(403).json({ status: false, message: "Only employee allowed" });
    }

    const from = req.query.from || "1970-01-01";
    const to = req.query.to || "2099-01-01";

    const rows = await attendanceService.getAttendanceForUser(user.id, from, to);

    return res.json({ status: true, data: { attendance: rows } });

  } catch (e) {
    console.error("FETCH ME ERROR ===>", e);
    res.status(500).json({ status: false, message: "Could not fetch attendance" });
  }
};



/* ======================= attendancee history PDF ============================ */




exports.downloadAttendanceHistoryJSON = async (req, res) => {
  try {
    const user = req.user;
    const { employee_id, from, to } = req.query;

    //  Validation
    if (!employee_id) {
      return res.status(400).json({
        status: false,
        message: "employee_id is required",
      });
    }

    //  Employees cannot download
    if (user.role === "employee") {
      return res.status(403).json({
        status: false,
        message: "Employees cannot download history",
      });
    }

    //  Plaza Manager restriction
    if (user.role === "plaza_manager") {
      const [checkUser] = await pool.query(
        "SELECT plaza_id FROM users WHERE id = ?",
        [employee_id]
      );

      if (!checkUser.length || checkUser[0].plaza_id !== user.plaza_id) {
        return res.status(403).json({
          status: false,
          message: "Not allowed to download this employee attendance",
        });
      }
    }

    //  Get attendance
    const attendance = await attendanceService.getAttendanceForUser(
      employee_id,
      from || "1970-01-01",
      to || "2099-12-31"
    );

    //  Get employee details
    const [emp] = await pool.query(
      "SELECT id, name, email FROM users WHERE id = ?",
      [employee_id]
    );

    const employee = emp[0];

    //  Final JSON Response
    return res.status(200).json({
      status: true,
      message: "Attendance history fetched successfully",
      data: {
        employee: {
          id: employee?.id,
          name: employee?.name,
          email: employee?.email,
        },
        dateRange: {
          from: from || "All",
          to: to || "All",
        },
        totalRecords: attendance.length,
        attendance,
      },
    });

  } catch (error) {
    console.error("DOWNLOAD JSON ERROR ===>", error);
    return res.status(500).json({
      status: false,
      message: "Could not fetch attendance history",
    });
  }
};


// admin view attendence


exports.allAttendance = async (req, res) => {
  try {
    const user = req.user;

    if (!["admin", "plaza_manager"].includes(user.role)) {
      return res.status(403).json({
        status: false,
        message: "Not authorized",
      });
    }

    const from = req.query.from || "1970-01-01";
    const to = req.query.to || "2099-12-31";

    const attendance = await attendanceService.getAllAttendance(
      user.role === "plaza_manager" ? user.plaza_id : null,
      from,
      to
    );

    return res.json({
      status: true,
      data: attendance,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Could not fetch attendance",
    });
  }
};



// attendnce pdf

exports.downloadAttendancePDF = async (req, res) => {
  try {
    const user = req.user;
    const { month, year, plaza_id } = req.query;

    if (!month || !year) {
      return res.status(400).json({
        status: false,
        message: "month and year are required",
      });
    }

    // 🔒 Only admin / plaza manager
    if (!["admin", "plaza_manager"].includes(user.role)) {
      return res.status(403).json({
        status: false,
        message: "Not authorized",
      });
    }

    let sql = `
      SELECT 
        u.name,
        u.employee_code,
        u.plaza_id,
        a.action,
        a.marked_time
      FROM attendance a
      JOIN users u ON u.id = a.user_id
      WHERE MONTH(a.marked_time)=?
      AND YEAR(a.marked_time)=?
    `;

    const params = [month, year];

    // 🔐 Plaza manager → own plaza only
    if (user.role === "plaza_manager") {
      sql += " AND u.plaza_id = ?";
      params.push(user.plaza_id);
    }

    // 👑 Admin → optional plaza filter
    if (user.role === "admin" && plaza_id) {
      sql += " AND u.plaza_id = ?";
      params.push(Number(plaza_id));
    }

    const [rows] = await pool.query(sql, params);

    if (!rows.length) {
      return res.status(404).json({
        status: false,
        message: "No attendance found",
      });
    }

    /* ===== PDF GENERATION ===== */
    const doc = new PDFDocument({ margin: 30 });
    const chunks = [];

    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => {
      const pdfBuffer = Buffer.concat(chunks);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=attendance.pdf"
      );
      res.send(pdfBuffer);
    });

    doc.fontSize(16).text("Attendance Report", { align: "center" });
    doc.moveDown();

    rows.forEach((r, i) => {
      doc
        .fontSize(10)
        .text(
          `${i + 1}. ${r.name} (${r.employee_code}) | ${r.action} | ${new Date(
            r.marked_time
          ).toLocaleString()}`
        );
    });

    doc.end();
  } catch (error) {
    console.error("PDF ERROR ===>", error);
    res.status(500).json({
      status: false,
      message: "Failed to generate PDF",
    });
  }
};


// download pdf
// controllers/attendance.controller.js


exports.downloadAttendancePDF = async (req, res) => {
  try {
    console.log("PDF API HIT");

    const { month, year } = req.query;
    const user = req.user;

    if (!month || !year) {
      return res.status(400).json({
        status: false,
        message: "month and year required",
      });
    }

    const monthNum = Number(month);
    const yearNum = Number(year);

    if (!monthNum || !yearNum) {
      return res.status(400).json({
        status: false,
        message: "Invalid month/year",
      });
    }

    // 👇 PASS SIMPLE VALUES (NOT req)
    const rows = await attendanceService.getAttendanceForPDF(
      monthNum,
      yearNum,
      user
    );

    if (!rows.length) {
      return res.status(404).json({
        status: false,
        message: "No attendance found",
      });
    }

    // ===== PDF =====
    const PDFDocument = require("pdfkit");
    const doc = new PDFDocument({ margin: 30 });
    const buffers = [];

    doc.on("data", buffers.push.bind(buffers));
    doc.on("end", () => {
      const pdf = Buffer.concat(buffers);
      res.setHeader("Content-Type", "application/pdf");
      res.send(pdf);
    });

    doc.fontSize(16).text("Attendance Report", { align: "center" });
    doc.moveDown();

    rows.forEach((r, i) => {
      doc.text(
        `${i + 1}. ${r.name} (${r.employee_code}) | ${r.action} | ${new Date(
          r.marked_time
        ).toLocaleString()}`
      );
    });

    doc.end();
  } catch (err) {
    console.error("PDF CONTROLLER ERROR:", err);
    res.status(500).json({
      status: false,
      message: "PDF generation failed",
    });
  }
};


