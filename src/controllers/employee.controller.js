// const pool = require("../config/db");
// const employeeService = require("../services/employee.service");

// exports.create = async (req, res) => {
//   try {
//     req.uploadFolder = "uploads/employees";

//     const { employee_code, name, email, phone, plaza_id } = req.body;
//     const imagePath = req.file.path;

//     const id = await employeeService.addEmployee(
//       { employee_code, name, email, phone },
//       imagePath,
//       plaza_id
//     );

//     res.json({ success: true, employee_id: id });
//   } catch (e) {
//     console.error(e);
//     res.status(500).json({ error: "Could not create employee" });
//   }
// };



const employeeService = require("../services/employee.service");

exports.create = async (req, res) => {
  try {
    // admin or manager
    const user = req.user;
    const plazaId = Number(req.body.plaza_id);
    if (user.role === "plaza_manager" && user.plaza_id !== plazaId) return res.status(403).json({ error: "Not allowed" });

    req.uploadFolder = "uploads/employees";

    const imagePath = req.file.path;
    const id = await employeeService.addEmployee({
      employee_code: req.body.employee_code,
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone
    }, imagePath, plazaId);

    res.json({ success: true, employee_id: id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not create employee" });
  }
};

exports.list = async (req, res) => {
  try {
    const plazaId = Number(req.query.plaza_id || req.user.plaza_id);
    if (req.user.role === "plaza_manager" && req.user.plaza_id !== plazaId) return res.status(403).json({ error: "Not allowed" });
    const rows = await employeeService.listEmployees(plazaId);
    res.json({ employees: rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not list employees" });
  }
};

