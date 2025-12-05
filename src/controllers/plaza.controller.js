// exports.create = async (req, res) => {
//   if (req.user.role !== "admin")
//     return res.status(403).json({ error: "Only admin can create plazas" });

//   const { name, location, timezone } = req.body;

//   const [result] = await pool.query(
//     "INSERT INTO plazas (name, location, timezone) VALUES (?, ?, ?)",
//     [name, location, timezone]
//   );

//   res.json({ success: true, plaza_id: result.insertId });
// };



const plazaService = require("../services/plaza.service");

// ⭐ Create Plaza (Only Admin)
exports.create = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin can create plazas" });
    }

    const { name, location, latitude, longitude, timezone } = req.body;

    if (!name) return res.status(400).json({ error: "Plaza name is required" });
    if (!latitude || !longitude)
      return res.status(400).json({ error: "Latitude & Longitude are required" });

    const id = await plazaService.createPlaza({ name, location, latitude, longitude, timezone });
    
    res.json({ success: true, plaza_id: id });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Could not create plaza" });
  }
};

// List all Plazas
exports.list = async (req, res) => {
  try {
    const plazas = await plazaService.listPlazas();
    res.json({ success: true, plazas });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Could not fetch plazas" });
  }
};
