// const jwt = require("jsonwebtoken");
// const authService = require("../services/auth.service");
// require("dotenv").config();

// module.exports.authenticate = async (req, res, next) => {
//   try {
//     const h = req.headers.authorization;
//     if (!h || !h.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });

//     const token = h.split(" ")[1];
//     const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

//     const user = await authService.findUserById(payload.userId);
//     if (!user) return res.status(401).json({ error: "Invalid token user not found" });

//     req.user = user;
//     next();
//   } catch (e) {
//     res.status(401).json({ error: "Invalid token" });
//   }
// };


// const jwt = require("jsonwebtoken");
// const pool = require("../config/db");
// require("dotenv").config();

// const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "change_this_secret";

// async function authenticate(req, res, next) {
//   try {
//     const h = req.headers.authorization;
//     if (!h || !h.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
//     const token = h.split(" ")[1];
//     const payload = jwt.verify(token, ACCESS_TOKEN_SECRET);

//     const [rows] = await pool.query("SELECT id, email, role, plaza_id, name FROM users WHERE id = ? LIMIT 1", [payload.userId]);
//     if (!rows.length) return res.status(401).json({ error: "Invalid token user not found" });

//     req.user = rows[0];
//     next();
//   } catch (err) {
//     return res.status(401).json({ error: "Invalid token" });
//   }
// }

// module.exports = { authenticate };




const jwt = require("jsonwebtoken");
const pool = require("../config/db");
require("dotenv").config();

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "change_this_secret";

async function authenticate(req, res, next) {
  try {
    const h = req.headers.authorization;
    if (!h || !h.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const token = h.split(" ")[1];
    const payload = jwt.verify(token, ACCESS_TOKEN_SECRET); // { userId, role, plaza_id }

    const [rows] = await pool.query(
      "SELECT id, email, role, plaza_id, name FROM users WHERE id = ? LIMIT 1",
      [payload.userId]
    );

    if (!rows.length) {
      return res.status(401).json({ error: "Invalid token user not found" });
    }

    req.user = rows[0]; // {id, email, role, plaza_id, name}
    next();
  } catch (err) {
    console.error(err);
    return res.status(401).json({ error: "Invalid token" });
  }
}

module.exports = { authenticate };
