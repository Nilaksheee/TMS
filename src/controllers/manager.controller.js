const pool = require("../config/db");
const bcrypt = require("bcryptjs");

/**
 * VERIFY MANAGER PIN
 * Only plaza_manager allowed
 */
exports.verifyManagerPin = async (req, res) => {
  try {
    const { pin } = req.body;
    const user = req.user; // authenticate middleware se aata hai

    if (!pin) {
      return res.status(400).json({
        success: false,
        message: "PIN is required",
      });
    }

    // Sirf plaza manager allow
    if (user.role !== "plaza_manager") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // Plaza ka manager PIN lao
    const [rows] = await pool.query(
      "SELECT manager_pin FROM plazas WHERE id = ?",
      [user.plaza_id]
    );

    if (!rows.length || !rows[0].manager_pin) {
      return res.status(404).json({
        success: false,
        message: "Manager PIN not set for this plaza",
      });
    }

    // PIN verify
    const isValid = await bcrypt.compare(pin, rows[0].manager_pin);

    if (!isValid) {
      return res.json({
        success: false,
        message: "Invalid Manager PIN",
      });
    }

    return res.json({
      success: true,
      message: "Manager verified successfully",
    });
  } catch (err) {
    console.error("verifyManagerPin error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
