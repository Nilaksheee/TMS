// const pool = require("../config/db");

// async function createPlaza(data) {
//   const [res] = await pool.query("INSERT INTO plazas (name, location, timezone) VALUES (?, ?, ?)", [data.name, data.location, data.timezone]);
//   return res.insertId;
// }

// async function listPlazas() {
//   const [rows] = await pool.query("SELECT * FROM plazas ORDER BY id DESC");
//   return rows;
// }

// module.exports = { createPlaza, listPlazas };



const pool = require("../config/db");

//  Create Plaza
async function createPlaza(data) {
  const [res] = await pool.query(
    "INSERT INTO plazas (name, location, latitude, longitude, timezone) VALUES (?, ?, ?, ?, ?)",
    [
      data.name,
      data.location,
      data.latitude,
      data.longitude,
      data.timezone || "UTC"
    ]
  );
  return res.insertId;
}

// List Plazas
async function listPlazas() {
  const [rows] = await pool.query(
    "SELECT id, name, location, latitude, longitude, timezone FROM plazas ORDER BY id DESC"
  );
  return rows;
}

module.exports = { createPlaza, listPlazas };
