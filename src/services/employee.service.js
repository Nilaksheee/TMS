// const pool = require("../config/db");
// const { createEmbedding } = require("./face.service");

// module.exports.addEmployee = async (data, imagePath, plazaId) => {
//   const [res] = await pool.query(
//     "INSERT INTO employees (employee_code, name, email, phone, plaza_id) VALUES (?, ?, ?, ?, ?)",
//     [data.employee_code, data.name, data.email, data.phone, plazaId]
//   );
//   const employeeId = res.insertId;

//   const embedding = await createEmbedding(imagePath);

//   await pool.query(
//     "INSERT INTO employee_photos (employee_id, image_path, embedding_json) VALUES (?, ?, ?)",
//     [employeeId, imagePath, JSON.stringify(embedding)]
//   );

//   return employeeId;
// };




const pool = require("../config/db");
const faceService = require("./face.service");

async function addEmployee(data, imagePath, plazaId) {
  const [res] = await pool.query(
    "INSERT INTO employees (employee_code, name, email, phone, plaza_id) VALUES (?, ?, ?, ?, ?)",
    [data.employee_code, data.name, data.email, data.phone, plazaId]
  );
  const employeeId = res.insertId;

  const embedding = await faceService.createEmbedding(imagePath);

  await pool.query(
    "INSERT INTO employee_photos (employee_id, image_path, embedding_json) VALUES (?, ?, ?)",
    [employeeId, imagePath, JSON.stringify(embedding)]
  );

  return employeeId;
}

async function listEmployees(plazaId) {
  const [rows] = await pool.query("SELECT * FROM employees WHERE plaza_id = ? ORDER BY id DESC", [plazaId]);
  return rows;
}

module.exports = { addEmployee, listEmployees };
