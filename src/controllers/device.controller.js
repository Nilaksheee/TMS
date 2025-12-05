const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const attendanceService = require("../services/attendance.service");
const faceService = require("../services/face.service");

exports.register = async (req, res) => {
  const { device_uuid, name, plaza_id, api_key } = req.body;
  const hash = await bcrypt.hash(api_key, 10);

  await pool.query(
    "INSERT INTO devices (device_uuid, name, plaza_id, api_key_hash) VALUES (?, ?, ?, ?)",
    [device_uuid, name, plaza_id, hash]
  );

  res.json({ success: true });
};

exports.checkin = async (req, res) => {
  const { uuid } = req.params;
  const { capture_time, api_key } = req.body;
  const dev = await require("../services/device.service").verifyDevice(uuid, api_key);
  if (!dev) return res.status(401).json({ error: "Invalid device" });

  const imagePath = req.file.path;
  const embedding = await faceService.createEmbedding(imagePath);

  const result = await attendanceService.process(
    dev.plaza_id,
    dev.id,
    imagePath,
    capture_time || new Date(),
    embedding
  );

  res.json(result);
};
