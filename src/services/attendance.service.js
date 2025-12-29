


const pool = require("../config/db");

/* ===================== FACE ATTENDANCE ===================== */

async function markAttendance(
  userId,
  plazaId,
  imagePath,
  captureTime,
  lat,
  lng,
  action
) {
  let attendanceDate;

  /* ================= CHECK-IN ================= */
  if (action === "checkin") {
    attendanceDate = captureTime.split(" ")[0]; // YYYY-MM-DD

    //  Prevent double check-in
    const [existing] = await pool.query(
      `
      SELECT id FROM attendance_logs
      WHERE user_id = ?
        AND attendance_date = ?
        AND action = 'checkin'
      `,
      [userId, attendanceDate]
    );

    if (existing.length) {
      throw new Error("Already checked in for this date");
    }
  }

  /* ================= CHECK-OUT ================= */
  if (action === "checkout") {
    // 🔎 Get last open check-in (night shift safe)
    const [lastIn] = await pool.query(
      `
      SELECT attendance_date
      FROM attendance_logs
      WHERE user_id = ?
        AND action = 'checkin'
      ORDER BY capture_time DESC
      LIMIT 1
      `,
      [userId]
    );

    if (!lastIn.length) {
      throw new Error("No active check-in found");
    }

    attendanceDate = lastIn[0].attendance_date;
  }

  /* ================= INSERT LOG ================= */
  const [insert] = await pool.query(
    `
    INSERT INTO attendance_logs
    (user_id, plaza_id, capture_time, attendance_date,
     status, action, image_path, latitude, longitude, source)
    VALUES (?, ?, ?, ?, 'success', ?, ?, ?, ?, 'face')
    `,
    [
      userId,
      plazaId,
      captureTime,
      attendanceDate,
      action,
      imagePath,
      lat,
      lng,
    ]
  );

  const [rows] = await pool.query(
    `SELECT * FROM attendance_logs WHERE id = ?`,
    [insert.insertId]
  );

  return {
    status: true,
    data: rows[0],
  };
}

/* ===================== MANUAL ATTENDANCE ===================== */

async function manualMark(userId, plazaId, captureTime, lat, lng, action) {
  const attendanceDate = captureTime.toISOString().split("T")[0];

  const [insert] = await pool.query(
    `
    INSERT INTO attendance_logs
    (user_id, plaza_id, capture_time, attendance_date,
     status, action, image_path, latitude, longitude, source)
    VALUES (?, ?, ?, ?, 'success', ?, NULL, ?, ?, 'manual')
    `,
    [userId, plazaId, captureTime, attendanceDate, action, lat, lng]
  );

  const [rows] = await pool.query(
    `SELECT * FROM attendance_logs WHERE id = ?`,
    [insert.insertId]
  );

  return {
    status: true,
    data: rows[0],
  };
}

/* ===================== EMPLOYEE VIEW ===================== */

async function getAttendanceForUser(userId, from, to) {
  const [rows] = await pool.query(
    `
    SELECT *
    FROM attendance_logs
    WHERE user_id = ?
      AND attendance_date BETWEEN ? AND ?
    ORDER BY capture_time DESC
    `,
    [userId, from, to]
  );
  return rows;
}

/* ===================== ADMIN / MANAGER ===================== */

async function getAllAttendance(plazaId, from, to) {
  let sql = `
    SELECT a.*, u.name, u.email, u.plaza_id
    FROM attendance_logs a
    JOIN users u ON u.id = a.user_id
    WHERE a.attendance_date BETWEEN ? AND ?
  `;

  const params = [from, to];

  if (plazaId) {
    sql += " AND u.plaza_id = ?";
    params.push(plazaId);
  }

  sql += " ORDER BY a.capture_time DESC";

  const [rows] = await pool.query(sql, params);
  return rows;
}

/* ===================== PDF ===================== */

async function getAttendanceForPDF(month, year, user) {
  let sql = `
    SELECT 
      u.name,
      u.employee_code,
      u.plaza_id,
      a.action,
      a.capture_time
    FROM attendance_logs a
    JOIN users u ON u.id = a.user_id
    WHERE MONTH(a.attendance_date)=?
      AND YEAR(a.attendance_date)=?
  `;

  const params = [month, year];

  if (user.role === "plaza_manager") {
    sql += " AND u.plaza_id = ?";
    params.push(user.plaza_id);
  }

  const [rows] = await pool.query(sql, params);
  return rows;
}

module.exports = {
  markAttendance,
  manualMark,
  getAttendanceForUser,
  getAllAttendance,
  getAttendanceForPDF,
};
