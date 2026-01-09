// services/attendance.pdf.service.js
const db = require("../config/db");

/* ================= ADMIN ================= */
const getAttendanceForAdmin = async (month, year) => {
  const [rows] = await db.query(
    `
    SELECT
      p.id AS plaza_id,
      p.name AS plaza_name,
      u.id AS user_id,
      u.name AS user_name,
      u.role AS user_role,
      a.attendance_date,
      a.checkin_time,
      a.checkout_time
    FROM attendance_logs a
    JOIN users u ON u.id = a.user_id
    JOIN plazas p ON p.id = a.plaza_id
    WHERE MONTH(a.attendance_date) = ?
      AND YEAR(a.attendance_date) = ?
    ORDER BY p.name, u.name, a.attendance_date
    `,
    [month, year]
  );

  return rows;
};

/* ================= PLAZA MANAGER ================= */
const getAttendanceForPlaza = async (
  plaza_id,
  month,
  year
) => {
  const [rows] = await db.query(
    `
    SELECT
      p.id AS plaza_id,
      p.name AS plaza_name,
      u.id AS user_id,
      u.name AS user_name,
      u.role AS user_role,
      a.attendance_date,
      a.checkin_time,
      a.checkout_time
    FROM attendance_logs a
    JOIN users u ON u.id = a.user_id
    JOIN plazas p ON p.id = a.plaza_id
    WHERE a.plaza_id = ?
      AND MONTH(a.attendance_date) = ?
      AND YEAR(a.attendance_date) = ?
    ORDER BY u.name, a.attendance_date
    `,
    [plaza_id, month, year]
  );

  return rows;
};

/* ================= EXPORT ( IMPORTANT) ================= */
module.exports = {
  getAttendanceForAdmin,
  getAttendanceForPlaza,
};
