// const pool = require("../config/db");
// const { hash } = require("../utils/password");

// async function createManager(data) {
//   const passwordHash = await hash(data.password);
//   const [res] = await pool.query(
//     "INSERT INTO users (email, password_hash, name, role, plaza_id) VALUES (?, ?, ?, 'plaza_manager', ?)",
//     [data.email, passwordHash, data.name, data.plaza_id]
//   );
//   return res.insertId;
// }

// async function createEmployeeUser(data) {
//   const passwordHash = data.password ? await hash(data.password) : null;
//   const [res] = await pool.query(
//     "INSERT INTO users (email, password_hash, name, role, plaza_id) VALUES (?, ?, ?, 'employee', ?)",
//     [data.email, passwordHash, data.name, data.plaza_id]
//   );
//   return res.insertId;
// }

// module.exports = { createManager, createEmployeeUser };




const pool = require("../config/db");
const { hash } = require("../utils/password");

// 🔹 Create Plaza Manager (by admin)
async function createManager(data) {
  // optional: check duplicate email
  const [exists] = await pool.query("SELECT id FROM users WHERE email = ? LIMIT 1", [data.email]);
  if (exists.length) {
    const err = new Error("Email already exists");
    err.code = "EMAIL_EXISTS";
    throw err;
  }

  const passwordHash = await hash(data.password);
  const [res] = await pool.query(
    "INSERT INTO users (email, password_hash, name, role, plaza_id) VALUES (?, ?, ?, 'plaza_manager', ?)",
    [data.email, passwordHash, data.name, data.plaza_id]
  );
  return res.insertId;
}

// 🔹 Create Employee (by admin or plaza_manager)
async function createEmployeeUser(data) {
  const [exists] = await pool.query("SELECT id FROM users WHERE email = ? LIMIT 1", [data.email]);
  if (exists.length) {
    const err = new Error("Email already exists");
    err.code = "EMAIL_EXISTS";
    throw err;
  }

  const passwordHash = data.password ? await hash(data.password) : null;

  const [res] = await pool.query(
    "INSERT INTO users (email, password_hash, name, role, plaza_id) VALUES (?, ?, ?, 'employee', ?)",
    [data.email, passwordHash, data.name, data.plaza_id]
  );
  return res.insertId;
}

module.exports = { createManager, createEmployeeUser };
