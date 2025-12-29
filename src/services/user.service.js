


// const pool = require("../config/db");
// const { hash } = require("../utils/password");

// // CREATE user
// async function createUser(data) {
//   // Basic duplicate checks (email and optional employee_id)
//   const [emailRows] = await pool.query("SELECT id FROM users WHERE email = ? LIMIT 1", [data.email]);
//   if (emailRows.length) {
//     const err = new Error("Email already exists");
//     err.code = "EMAIL_EXISTS";
//     throw err;
//   }

//   if (data.employee_id) {
//     const [eidRows] = await pool.query("SELECT id FROM users WHERE employee_id = ? LIMIT 1", [data.employee_id]);
//     if (eidRows.length) {
//       const err = new Error("employee_id already exists");
//       err.code = "EMPLOYEE_ID_EXISTS";
//       throw err;
//     }
//   }

//   const passwordHash = await hash(data.password);

//   const [res] = await pool.query(
//     `INSERT INTO users 
//     (email, password_hash, name, role, plaza_id, employee_id, department, designation, phone)
//     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//     [
//       data.email,
//       passwordHash,
//       data.name,
//       data.role,
//       data.plaza_id,
//       data.employee_id || null,
//       data.department || null,
//       data.designation || null,
//       data.phone || null
//     ]
//   );

//   return res.insertId;
// }

// // GET all employees (Admin only)
// async function getAllEmployees() {
//   const [rows] = await pool.query(
//     `SELECT id, name, email, plaza_id, role, employee_id, department, designation, phone 
//      FROM users WHERE role='employee'`
//   );
//   return rows;
// }

// // GET employees by specific plaza (Plaza Manager)
// async function getEmployeesByPlaza(plaza_id) {
//   const [rows] = await pool.query(
//     `SELECT id, name, email, plaza_id, role, employee_id, department, designation, phone 
//      FROM users WHERE role='employee' AND plaza_id = ?`,
//     [plaza_id]
//   );
//   return rows;
// }

// // Find user by ID (useful for update/delete)
// async function findById(id) {
//   const [rows] = await pool.query("SELECT * FROM users WHERE id = ? LIMIT 1", [id]);
//   return rows[0] || null; // return single object or null
// }

// // Update user details
// async function updateUser(id, data) {
//   const fields = [];
//   const values = [];

//   // Prevent writing password directly; if password present, ignore here (handle separately)
//   const skipKeys = new Set(["id", "password", "password_hash", "role", "plaza_id"]);
//   Object.entries(data).forEach(([key, value]) => {
//     if (skipKeys.has(key)) return;
//     fields.push(`${key} = ?`);
//     values.push(value);
//   });

//   if (!fields.length) return; // no changes, ignore

//   values.push(id);
//   await pool.query(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`, values);
// }

// // Delete user
// async function deleteUser(id) {
//   await pool.query("DELETE FROM users WHERE id = ?", [id]);
// }

// module.exports = {
//   createUser,
//   getAllEmployees,
//   getEmployeesByPlaza,
//   findById,
//   updateUser,
//   deleteUser
// };


const pool = require("../config/db");
const { hash } = require("../utils/password");



async function saveUserPhoto(data) {
  const [res] = await pool.query(
    `INSERT INTO user_photos (user_id, image_path, embedding_json)
     VALUES (?, ?, ?)`,
    [data.user_id, data.image_path, data.embedding_json]
  );

  return res.insertId;
}


// =============================
// CREATE USER
// =============================
async function createUser(data) {
  // Duplicate email
  const [emailRows] = await pool.query(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [data.email]
  );
  if (emailRows.length) {
    const err = new Error("Email already exists");
    err.code = "EMAIL_EXISTS";
    throw err;
  }

  // Duplicate employee_id
  if (data.employee_id) {
    const [eidRows] = await pool.query(
      "SELECT id FROM users WHERE employee_id = ? LIMIT 1",
      [data.employee_id]
    );
    if (eidRows.length) {
      const err = new Error("employee_id already exists");
      err.code = "EMPLOYEE_ID_EXISTS";
      throw err;
    }
  }

  // Duplicate employee_code
  if (data.employee_code) {
    const [ecodeRows] = await pool.query(
      "SELECT id FROM users WHERE employee_code = ? LIMIT 1",
      [data.employee_code]
    );
    if (ecodeRows.length) {
      const err = new Error("employee_code already exists");
      err.code = "EMPLOYEE_CODE_EXISTS";
      throw err;
    }
  }

  const passwordHash = await hash(data.password);

  const [res] = await pool.query(
    `INSERT INTO users 
      (email, password_hash, name, role, plaza_id,
       employee_id, employee_code, department, designation, phone,
       dob, gender, joining_date, profile_image)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.email,
      passwordHash,
      data.name,
      data.role,
      data.plaza_id,
      data.employee_id || null,
      data.employee_code || null,
      data.department || null,
      data.designation || null,
      data.phone || null,
      data.dob || null,
      data.gender || null,
      data.joining_date || null,
      data.profile_image || null
    ]
  );

  return res.insertId;
}


// =============================
// GET ALL EMPLOYEES (ADMIN)
// =============================
async function getAllEmployees() {
  const [rows] = await pool.query(
    `SELECT 
        id, name, email, plaza_id, role, employee_id,
        employee_code, department, designation, phone
     FROM users 
     WHERE role='employee'`
  );
  return rows;
}

// =============================
// GET EMPLOYEES BY PLAZA (PLAZA MANAGER)
// =============================
async function getEmployeesByPlaza(plaza_id) {
  const [rows] = await pool.query(
    `SELECT 
        id, name, email, plaza_id, role, employee_id,
        employee_code, department, designation, phone
     FROM users 
     WHERE role='employee' AND plaza_id = ?`,
    [plaza_id]
  );
  return rows;
}

// =============================
// FIND USER BY ID
// =============================
async function findById(id) {
  const [rows] = await pool.query(
    "SELECT * FROM users WHERE id = ? LIMIT 1",
    [id]
  );
  return rows[0] || null;
}

// =============================
// UPDATE USER
// =============================
async function updateUser(id, data) {
  const fields = [];
  const values = [];

  // Cannot update password, role, plaza here
  const skipKeys = new Set(["id", "password", "password_hash", "role", "plaza_id"]);

  // Check email duplicate if updating email
  if (data.email) {
    data.email = data.email.toLowerCase();
    const [rows] = await pool.query(
      "SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1",
      [data.email, id]
    );
    if (rows.length) {
      const err = new Error("Email already exists");
      err.code = "EMAIL_EXISTS";
      throw err;
    }
  }

  // Build update SQL
  for (const [key, value] of Object.entries(data)) {
    if (skipKeys.has(key)) continue;
    fields.push(`${key} = ?`);
    values.push(value);
  }

  if (!fields.length) return;

  values.push(id);

  await pool.query(
    `UPDATE users SET ${fields.join(", ")} WHERE id = ?`,
    values
  );
}

// =============================
// DELETE USER
// =============================
async function deleteUser(id) {
  await pool.query("DELETE FROM users WHERE id = ?", [id]);
}

module.exports = {
  saveUserPhoto,
  createUser,
  getAllEmployees,
  getEmployeesByPlaza,
  findById,
  updateUser,
  deleteUser
};
