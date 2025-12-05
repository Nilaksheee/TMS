const pool = require("../config/db");
const bcrypt = require("bcryptjs");

module.exports.verifyDevice = async (uuid, apiKey) => {
  const [rows] = await pool.query("SELECT * FROM devices WHERE _uuid = ?", [uuid]);
  if (!rows.length) return null;

  const dev = rows[0];
  const ok = await bcrypt.compare(apiKey, dev.api_key_hash);
  return ok ? dev : null;
};
