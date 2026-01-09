





const pool = require("../config/db");

/* ================= IST HELPERS ================= */

function getISTNow() {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );
}

function getAttendanceDateIST() {
  const now = getISTNow();
  const hour = now.getHours();

  if (hour < 8) {
    const prev = new Date(now);
    prev.setDate(now.getDate() - 1);
    return prev.toISOString().split("T")[0];
  }

  return now.toISOString().split("T")[0];
}

/* ================= FACE ATTENDANCE ================= */




async function markAttendance(userId, plazaId, imagePath, lat, lng) {
  try {
    lat = typeof lat === "number" ? lat : null;
    lng = typeof lng === "number" ? lng : null;

    const now = getISTNow();
    const attendanceDate = getAttendanceDateIST();

    const [rows] = await pool.query(
      `SELECT * FROM attendance_logs
       WHERE user_id = ? AND attendance_date = ?
       LIMIT 1`,
      [userId, attendanceDate]
    );

    /* ========== FIRST CHECK-IN ========== */
    if (rows.length === 0) {
      const [insert] = await pool.query(
        `INSERT INTO attendance_logs
         (user_id, plaza_id, attendance_date, checkin_time,
          status, action, image_path, latitude, longitude, source)
         VALUES (?, ?, ?, ?, 'success', 'checkin', ?, ?, ?, 'face')`,
        [userId, plazaId, attendanceDate, now, imagePath, lat, lng]
      );

      const [result] = await pool.query(
        `SELECT *
         FROM attendance_logs
         WHERE id = ?`,
        [insert.insertId]
      );

      // PRODUCTION LOG
      // console.log(" CHECK-IN SAVED =>", result[0]);

      return {
        status: true,
        action: "checkin",
        data: result[0],
      };
    }

    /* ========== CHECK-OUT ========== */
    await pool.query(
      `UPDATE attendance_logs
       SET checkout_time = ?, action = 'checkout',
           image_path = ?, latitude = ?, longitude = ?
       WHERE id = ?`,
      [now, imagePath, lat, lng, rows[0].id]
    );

    const [updated] = await pool.query(
      `SELECT *
       FROM attendance_logs
       WHERE id = ?`,
      [rows[0].id]
    );

    //  PRODUCTION LOG
    // console.log(" CHECK-OUT UPDATED =>", updated[0]);

    return {
      status: true,
      action: "checkout",
      data: updated[0],
    };
  } catch (error) {
    console.error("MARK ATTENDANCE ERROR =>", error);
    throw error;
  }
}


/* ================= ADMIN / MANAGER ================= */

async function getAllAttendance(plazaId, from, to) {
  let sql = `
    SELECT
      a.id,
      a.user_id,
      a.plaza_id,
      a.attendance_date,
      a.checkin_time,
      a.checkout_time,
      a.action,
      u.name,
      u.email
    FROM attendance_logs a
    JOIN users u ON u.id = a.user_id
    WHERE a.attendance_date BETWEEN ? AND ?
  `;

  const params = [from, to];

  if (plazaId) {
    sql += " AND a.plaza_id = ?";
    params.push(plazaId);
  }

  sql += " ORDER BY a.attendance_date DESC";

  const [rows] = await pool.query(sql, params);
  return rows;
}

/* ================= EMPLOYEE ================= */

async function getAttendanceForUser(userId, from, to) {
  const [rows] = await pool.query(
    `SELECT *
     FROM attendance_logs
     WHERE user_id = ?
       AND attendance_date BETWEEN ? AND ?
     ORDER BY attendance_date DESC`,
    [userId, from, to]
  );

  return rows;
}

/* ================= MANUAL MARK ================= */

async function manualMark(userId, plazaId, punchTime, lat, lng, action) {
  const [insert] = await pool.query(
    `INSERT INTO attendance_logs
     (user_id, plaza_id, checkin_time,
      status, action, latitude, longitude, source)
     VALUES (?, ?, ?, 'success', ?, ?, ?, 'manual')`,
    [userId, plazaId, punchTime, action, lat, lng]
  );

  const [rows] = await pool.query(
    `SELECT * FROM attendance_logs WHERE id = ?`,
    [insert.insertId]
  );

  return { status: true, data: rows[0] };
}
/* ===================== PDF DATA ===================== */

// async function getAttendanceForPDF(month, year, user) {
//   let sql = `
//     SELECT 
//       u.name,
//       u.employee_code,
//       u.plaza_id,
//       a.action,
//       a.capture_time
//     FROM attendance_logs a
//     JOIN users u ON u.id = a.user_id
//     WHERE MONTH(a.capture_time)=?
//       AND YEAR(a.capture_time)=?
//   `;

//   const params = [month, year];

//   // Plaza manager → own plaza only
//   if (user.role === "plaza_manager") {
//     sql += " AND u.plaza_id = ?";
//     params.push(user.plaza_id);
//   }

//   const [rows] = await pool.query(sql, params);
//   return rows;
// }


/* ================= EXPORTS ================= */

module.exports = {
  markAttendance,
  getAllAttendance,
  getAttendanceForUser,
    // getAttendanceForPDF, 
      manualMark,
};

 