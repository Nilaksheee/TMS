const attendanceService = require("../services/attendance.service");
const faceService = require("../services/face.service");

exports.faceCheckin = async (req, res) => {
  try {
    req.uploadFolder = "uploads/attendance";
    const plazaId = Number(req.body.plaza_id);
    const captureTime = req.body.capture_time || new Date();

    const imagePath = req.file.path;
    const embedding = await faceService.createEmbedding(imagePath);

    const result = await attendanceService.processFaceCheckin(plazaId, imagePath, captureTime, embedding);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not process checkin" });
  }
};

exports.manual = async (req, res) => {
  try {
    const user = req.user;
    if (!["admin", "plaza_manager"].includes(user.role)) return res.status(403).json({ error: "Not allowed" });

    const { employee_id, capture_time } = req.body;
    const r = await attendanceService.manualMark(employee_id, capture_time);
    res.json(r);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not mark attendance" });
  }
};

exports.me = async (req, res) => {
  try {
    const user = req.user;
    if (user.role !== "employee") return res.status(403).json({ error: "Only employee allowed" });

    const from = req.query.from || "1970-01-01";
    const to = req.query.to || "2099-01-01";
    const rows = await attendanceService.getAttendanceForEmployee(user.id, from, to);
    res.json({ attendance: rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not fetch attendance" });
  }
};
