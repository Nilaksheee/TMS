const plazaService = require("../services/plaza.service");
const pool = require("../config/db");
const bcrypt = require("bcryptjs");

// =============================
// CREATE PLAZA (ADMIN ONLY)
// =============================
exports.create = async (req, res) => {
  try {
    if (!req.user || req.user.role.toLowerCase() !== "admin") {
      return res.status(403).json({
        status: false,
        message: "Only admin can create plazas",
      });
    }

    let { name, location, latitude, longitude, timezone } = req.body;
    name = (name || "").trim();
    timezone = timezone || "UTC";

    if (!name) {
      return res.status(400).json({
        status: false,
        message: "Plaza name is required",
      });
    }

    if (latitude == null || longitude == null) {
      return res.status(400).json({
        status: false,
        message: "Latitude & Longitude are required",
      });
    }

    if (await plazaService.plazaAlreadyExists(name)) {
      return res.status(400).json({
        status: false,
        message: "Plaza with this name already exists",
      });
    }

    const id = await plazaService.createPlaza({
      name,
      location,
      latitude,
      longitude,
      timezone,
    });

    res.json({ status: true, data: { plaza_id: id } });

  } catch (err) {
    console.error("PLAZA CREATE ERROR =>", err);
    res.status(500).json({
      status: false,
      message: "Could not create plaza",
    });
  }
};

// =============================
// LIST PLAZAS (All Auth Users)
// =============================
exports.list = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: false,
        message: "Unauthorized",
      });
    }

    const plazas = await plazaService.listPlazas();
    res.json({ status: true, data: plazas });

  } catch (err) {
    console.error("PLAZA LIST ERROR =>", err);
    res.status(500).json({
      status: false,
      message: "Could not fetch plazas",
    });
  }
};

// =============================
// UPDATE PLAZA (ADMIN ONLY)
// =============================
exports.update = async (req, res) => {
  try {
    if (!req.user || req.user.role.toLowerCase() !== "admin") {
      return res.status(403).json({
        status: false,
        message: "Only admin can update plazas",
      });
    }

    const plazaId = req.params.id;
    const existing = await plazaService.findPlazaById(plazaId);

    if (!existing) {
      return res.status(404).json({
        status: false,
        message: "Plaza not found",
      });
    }

    const update = req.body;

    // Prevent duplicate names
    if (update.name) {
      const exists = await plazaService.plazaAlreadyExists(update.name, plazaId);
      if (exists) {
        return res.status(400).json({
          status: false,
          message: "Another plaza with this name already exists",
        });
      }
    }

    // Validate timezone format
    if (update.timezone && !/^[A-Za-z_\/]+$/.test(update.timezone)) {
      return res.status(400).json({
        status: false,
        message: "Invalid timezone format",
      });
    }

    await plazaService.updatePlaza(plazaId, update);

    res.json({
      status: true,
      message: "Plaza updated successfully",
    });

  } catch (err) {
    console.error("PLAZA UPDATE ERROR =>", err);
    res.status(500).json({
      status: false,
      message: "Could not update plaza",
    });
  }
};

// =============================
// DELETE PLAZA (ADMIN ONLY)
// =============================
exports.delete = async (req, res) => {
  try {
    if (!req.user || req.user.role.toLowerCase() !== "admin") {
      return res.status(403).json({
        status: false,
        message: "Only admin can delete plazas",
      });
    }

    const plazaId = req.params.id;

    const existing = await plazaService.findPlazaById(plazaId);
    if (!existing) {
      return res.status(404).json({
        status: false,
        message: "Plaza not found",
      });
    }

    // Prevent deleting plaza with employees
    const userCount = await plazaService.countUsersInPlaza(plazaId);
    if (userCount > 0) {
      return res.status(400).json({
        status: false,
        message: "Cannot delete plaza — employees exist in this plaza",
      });
    }

    await plazaService.deletePlaza(plazaId);

    res.json({
      status: true,
      message: "Plaza deleted successfully",
    });

  } catch (err) {
    console.error("PLAZA DELETE ERROR =>", err);
    res.status(500).json({
      status: false,
      message: "Could not delete plaza",
    });
  }
};



///pin
exports.setManagerPin = async (req, res) => {
  try {
    const { plazaId, pin } = req.body;

    if (!plazaId || !pin) {
      return res.status(400).json({
        success: false,
        message: "plazaId and pin required",
      });
    }

    const hashedPin = await bcrypt.hash(pin, 10);

    await pool.query(
      "UPDATE plazas SET manager_pin = ? WHERE id = ?",
      [hashedPin, plazaId]
    );

    res.json({
      success: true,
      message: "Manager PIN updated successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
