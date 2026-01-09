


const jwt = require("jsonwebtoken");
const pool = require("../config/db");

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        status: false,
        message: "Unauthorized",
      });
    }

    const token = authHeader.split(" ")[1];

    // verify token
    const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const userId = payload.userId || payload.id;

    //  FETCH USER WITH STATUS
    const [rows] = await pool.query(
      `
      SELECT 
        id,
        name,
        email,
        role,
        plaza_id,
        status
      FROM users
      WHERE id = ?
      LIMIT 1
      `,
      [userId]
    );

    if (!rows.length) {
      return res.status(401).json({
        status: false,
        message: "User not found",
      });
    }

    const user = rows[0];

    //  BLOCK INACTIVE USERS
    if (user.status !== "active") {
      return res.status(403).json({
        status: false,
        message: "Account is inactive. Contact admin.",
      });
    }

    // FULL USER AVAILABLE EVERYWHERE
    req.user = user;

    next();
  } catch (err) {
    console.error("AUTH ERROR =>", err);
    return res.status(401).json({
      status: false,
      message: "Invalid token",
    });
  }
}

module.exports = { authenticate };


