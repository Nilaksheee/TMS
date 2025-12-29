const pool = require("../config/db");

// =============================
// CREATE PLAZA
// =============================
async function createPlaza(data) {
  const [res] = await pool.query(
    `INSERT INTO plazas (name, location, latitude, longitude, timezone)
     VALUES (?, ?, ?, ?, ?)`,
    [
      data.name,
      data.location || null,
      data.latitude,
      data.longitude,
      data.timezone || "UTC",
    ]
  );
  return res.insertId;
}

// =============================
// LIST PLAZAS
// =============================
async function listPlazas() {
  const [rows] = await pool.query(
    `SELECT id, name, location, latitude, longitude, timezone, created_at
     FROM plazas ORDER BY id DESC`
  );
  return rows;
}

// =============================
// FIND PLAZA BY ID
// =============================
async function findPlazaById(id) {
  const [rows] = await pool.query(
    "SELECT * FROM plazas WHERE id = ? LIMIT 1",
    [id]
  );
  return rows[0] || null;
}

// =============================
// CHECK IF PLAZA NAME EXISTS
// Supports excluding ID (for update)
// =============================
async function plazaAlreadyExists(name, excludeId = null) {
  let sql = "SELECT id FROM plazas WHERE LOWER(name) = LOWER(?)";
  const params = [name];

  if (excludeId) {
    sql += " AND id != ?";
    params.push(excludeId);
  }

  const [rows] = await pool.query(sql, params);
  return rows.length > 0;
}

// =============================
// UPDATE PLAZA
// =============================
async function updatePlaza(id, data) {
  const fields = [];
  const values = [];

  const allowed = ["name", "location", "latitude", "longitude", "timezone"];

  for (const [key, value] of Object.entries(data)) {
    if (!allowed.includes(key)) continue;
    fields.push(`${key} = ?`);
    values.push(value);
  }

  if (fields.length === 0) return;

  values.push(id);

  await pool.query(
    `UPDATE plazas SET ${fields.join(", ")} WHERE id = ?`,
    values
  );
}

// =============================
// COUNT USERS IN A PLAZA
// (Prevent plaza deletion)
// =============================
async function countUsersInPlaza(plaza_id) {
  const [rows] = await pool.query(
    "SELECT COUNT(*) AS count FROM users WHERE plaza_id = ?",
    [plaza_id]
  );
  return rows[0].count;
}

async function plazaExists(id) {
  const [rows] = await pool.query(
    "SELECT id FROM plazas WHERE id = ? LIMIT 1",
    [id]
  );
  return rows.length > 0;
}


// =============================
// DELETE PLAZA
// =============================
async function deletePlaza(id) {
  await pool.query("DELETE FROM plazas WHERE id = ?", [id]);
}

module.exports = {
  createPlaza,
  listPlazas,
  findPlazaById,
  plazaAlreadyExists,
  updatePlaza,
  countUsersInPlaza,
  deletePlaza,
  plazaExists
};
