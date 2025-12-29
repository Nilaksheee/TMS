const pool = require("../config/db");

exports.getPlazaManagerList = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        u.id AS manager_id,
        u.name AS manager_name,
        u.email,
        u.status,
        p.id AS plaza_id,
        p.name AS plaza_name,
        p.location
      FROM users u
      LEFT JOIN plazas p ON p.id = u.plaza_id
      WHERE u.role = 'plaza_manager'
      ORDER BY u.created_at DESC
    `);

    return res.json({
      status: true,
      data: rows,
    });
  } catch (err) {
    console.error("PLAZA MANAGER LIST ERROR:", err);
    return res.status(500).json({
      status: false,
      message: "Internal Server Error",
    });
  }
};
