// const pool = require("../config/db");
// const { cosineSimilarity } = require("../utils/vector");

// module.exports.process = async (plazaId, imagePath, captureTime, embedding) => {
//   const [rows] = await pool.query(`
//     SELECT ep.id, ep.embedding_json, e.id AS employee_id
//     FROM employee_photos ep
//     JOIN employees e ON e.id = ep.employee_id
//     WHERE e.plaza_id = ?
//   `, [plazaId]);

//   let best = null;

//   for (const r of rows) {
//     const emb = JSON.parse(r.embedding_json);
//     const score = cosineSimilarity(embedding, emb);
//     if (!best || score > best.score) {
//       best = { employee_id: r.employee_id, score };
//     }
//   }

//   const MATCH_THRESHOLD = 0.80;
//   if (!best || best.score < MATCH_THRESHOLD) {
//     await pool.query(
//       "INSERT INTO attendance_logs (employee_id, plaza_id,  status, image_path, capture_time) VALUES (NULL, ?, ?, 'unknown', ?, ?)",
//       [plazaId, imagePath, captureTime]
//     );
//     return { status: "unknown" };
//   }

//   // Check duplicate (last 2 min)
//   const [dup] = await pool.query(
//     `SELECT id FROM attendance_logs WHERE employee_id = ? AND capture_time > (NOW() - INTERVAL 2 MINUTE) LIMIT 1`,
//     [best.employee_id]
//   );

//   if (dup.length) {
//     await pool.query(
//       "INSERT INTO attendance_logs (employee_id, plaza_id, status, image_path, capture_time, match_score) VALUES (?, ?, ?, 'duplicate', ?, ?, ?)",
//       [best.employee_id, plazaId, imagePath, captureTime, best.score]
//     );
//     return { status: "duplicate", employee_id: best.employee_id };
//   }

//   await pool.query(
//     "INSERT INTO attendance_logs (employee_id, plaza_id, status, image_path, capture_time, match_score) VALUES (?, ?, ?, 'success', ?, ?, ?)",
//     [best.employee_id, plazaId, imagePath, captureTime, best.score]
//   );

//   return { status: "success", employee_id: best.employee_id, score: best.score };
// };


const pool = require("../config/db");
const { cosineSimilarity } = require("../utils/vector");

async function processFaceCheckin(plazaId, imagePath, captureTime, embedding) {
  const [rows] = await pool.query(`
    SELECT ep.id, ep.embedding_json, e.id AS employee_id
    FROM employee_photos ep
    JOIN employees e ON e.id = ep.employee_id
    WHERE e.plaza_id = ?
  `, [plazaId]);

  let best = null;
  for (const r of rows) {
    const emb = JSON.parse(r.embedding_json);
    const score = cosineSimilarity(embedding, emb);
    if (!best || score > best.score) best = { employee_id: r.employee_id, score };
  }

  const MATCH_THRESHOLD = 0.80;

  if (!best || best.score < MATCH_THRESHOLD) {
    await pool.query(
      "INSERT INTO attendance_logs (employee_id, plaza_id, status, image_path, capture_time) VALUES (NULL, ?, 'unknown', ?, ?)",
      [plazaId, imagePath, captureTime]
    );
    return { status: "unknown" };
  }

  // duplicate check (2 minutes)
  const [dup] = await pool.query(
    `SELECT id FROM attendance_logs WHERE employee_id = ? AND capture_time > (NOW() - INTERVAL 2 MINUTE) LIMIT 1`,
    [best.employee_id]
  );

  if (dup.length) {
    await pool.query(
      "INSERT INTO attendance_logs (employee_id, plaza_id, status, image_path, capture_time, match_score) VALUES (?, ?, 'duplicate', ?, ?, ?)",
      [best.employee_id, plazaId, imagePath, captureTime, best.score]
    );
    return { status: "duplicate", employee_id: best.employee_id };
  }

  await pool.query(
    "INSERT INTO attendance_logs (employee_id, plaza_id, status, image_path, capture_time, match_score) VALUES (?, ?, 'success', ?, ?, ?)",
    [best.employee_id, plazaId, imagePath, captureTime, best.score]
  );

  return { status: "success", employee_id: best.employee_id, score: best.score };
}

async function manualMark(employeeId, captureTime) {
  await pool.query(
    "INSERT INTO attendance_logs (employee_id, plaza_id, status, capture_time) SELECT ?, plaza_id, 'manual', ? FROM employees WHERE id = ?",
    [employeeId, captureTime, employeeId]
  );
  return { ok: true };
}

async function getAttendanceForEmployee(employeeId, from, to) {
  const [rows] = await pool.query(
    "SELECT * FROM attendance_logs WHERE employee_id = ? AND capture_time BETWEEN ? AND ? ORDER BY capture_time DESC",
    [employeeId, from, to]
  );
  return rows;
}

module.exports = { processFaceCheckin, manualMark, getAttendanceForEmployee };
