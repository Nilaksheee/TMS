

// const jwt = require("jsonwebtoken");
// const pool = require("../config/db");
// require("dotenv").config();

// const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;

// async function authenticate(req, res, next) {
//   try {
//     const h = req.headers.authorization;
//     if (!h || !h.startsWith("Bearer ")) {
//       return res.status(401).json({ status: false, message: "Unauthorized" });
//     }

//     const token = h.split(" ")[1];
//     const payload = jwt.verify(token, ACCESS_TOKEN_SECRET);

//     const userId = payload.userId || payload.id;

//     const [rows] = await pool.query(
//       "SELECT id, email, role, plaza_id, name, password_hash FROM users WHERE id = ? LIMIT 1",
//       [userId]
//     );




//     if (!rows.length) {
//       return res.status(401).json({ status: false, message: "Invalid token user not found" });
//     }

//     req.user = rows[0];
//     next();
//   } catch (err) {
//     console.error("AUTH ERROR =>", err);
//     return res.status(401).json({ status: false, message: "Invalid token" });
//   }
// }

// module.exports = { authenticate };




const jwt = require("jsonwebtoken");
const pool = require("../config/db");

async function authenticate(req, res, next) {
  try {
    const h = req.headers.authorization;
    if (!h || !h.startsWith("Bearer ")) {
      return res.status(401).json({ status: false, message: "Unauthorized" });
    }

    const token = h.split(" ")[1];
    const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const userId = payload.id || payload.userId;

    const [rows] = await pool.query(
      "SELECT id, role, plaza_id FROM users WHERE id = ? LIMIT 1",
      [userId]
    );

    if (!rows.length) {
      return res.status(401).json({ status: false, message: "Invalid token" });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    return res.status(401).json({ status: false, message: "Invalid token" });
  }
}

module.exports = { authenticate };
