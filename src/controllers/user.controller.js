// const userService = require("../services/user.service");

// exports.createManager = async (req, res) => {
//   try {
//     if (req.user.role !== "admin") return res.status(403).json({ error: "Only admin can create managers" });
//     const { name, email, password, plaza_id } = req.body;
//     const id = await userService.createManager({ name, email, password, plaza_id });
//     res.json({ success: true, manager_id: id });
//   } catch (e) {
//     console.error(e);
//     res.status(500).json({ error: "Could not create manager" });
//   }
// };

// exports.createEmployeeUser = async (req, res) => {
//   try {
//     // Admin or plaza_manager can create employee user
//     if (req.user.role === "plaza_manager" && req.user.plaza_id != req.body.plaza_id) return res.status(403).json({ error: "Not allowed" });

//     const { name, email, password, plaza_id } = req.body;
//     const id = await userService.createEmployeeUser({ name, email, password, plaza_id });
//     res.json({ success: true, user_id: id });
//   } catch (e) {
//     console.error(e);
//     res.status(500).json({ error: "Could not create user" });
//   }
// };




const userService = require("../services/user.service");

exports.createManager = async (req, res) => {
  try {
    // Only admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin can create managers" });
    }

    const { name, email, password, plaza_id } = req.body;

    if (!name || !email || !password || !plaza_id) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const id = await userService.createManager({ name, email, password, plaza_id });
    res.json({ success: true, manager_id: id });
  } catch (e) {
    console.error(e);
    if (e.code === "EMAIL_EXISTS") {
      return res.status(400).json({ error: "Email already exists" });
    }
    res.status(500).json({ error: "Could not create manager" });
  }
};

exports.createEmployeeUser = async (req, res) => {
  try {
    // Admin or plaza_manager can create employee user
    if (!["admin", "plaza_manager"].includes(req.user.role)) {
      return res.status(403).json({ error: "Only admin or plaza manager can create employees" });
    }

    const { name, email, password, plaza_id } = req.body;

    if (!name || !email || !plaza_id) {
      return res.status(400).json({ error: "name, email, plaza_id are required" });
    }

    const id = await userService.createEmployeeUser({ name, email, password, plaza_id,role });
    res.json({ success: true, user_id: id });
  } catch (e) {
    console.error(e);
    if (e.code === "EMAIL_EXISTS") {
      return res.status(400).json({ error: "Email already exists" });
    }
    res.status(500).json({ error: "Could not create user" });
  }
};
