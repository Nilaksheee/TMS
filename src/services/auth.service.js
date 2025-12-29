


const pool = require("../config/db");
const { compare, hash } = require("../utils/password");
const { generateAccessToken, generateRefreshTokenPair } = require("../utils/token");
const bcrypt = require("bcryptjs");

const REFRESH_TOKEN_DAYS = Number(process.env.REFRESH_TOKEN_DAYS || 30);

async function findUserByEmail(email) {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);
  return rows[0];
}

async function findUserById(id) {
  const [rows] = await pool.query("SELECT id, email, name, role, plaza_id FROM users WHERE id = ? LIMIT 1", [id]);
  return rows[0];
}





async function createRefreshToken(userId) {
  const { tokenId, secret, token } = generateRefreshTokenPair();
  const secretHash = await bcrypt.hash(secret, 10);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);
  await pool.query(
    "INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, revoked, created_at) VALUES (?, ?, ?, ?, 0, NOW())",
    [tokenId, userId, secretHash, expiresAt]
  );
  return token;
}

async function revokeRefreshTokenById(id) {
  await pool.query("UPDATE refresh_tokens SET revoked = 1 WHERE id = ?", [id]);
}

async function login(email, password) {
  const userRow = await findUserByEmail(email);
  if (!userRow) return null;
  const ok = await compare(password, userRow.password_hash);
  if (!ok) return null;

  const payload = { userId: userRow.id, role: userRow.role, plazaId: userRow.plaza_id };
  const accessToken = generateAccessToken(payload);
  const refreshToken = await createRefreshToken(userRow.id);

  return { user: { id: userRow.id, email: userRow.email, role: userRow.role, name: userRow.name, plaza_id: userRow.plaza_id }, accessToken, refreshToken };
}

async function refresh(refreshToken) {
  if (!refreshToken || !refreshToken.includes(".")) {
    throw new Error("Invalid token");
  }

  const [tokenId, secret] = refreshToken.split(".", 2);

  const [rows] = await pool.query(
    "SELECT * FROM refresh_tokens WHERE id = ? AND revoked = 0 LIMIT 1",
    [tokenId]
  );

  const tokenRow = rows[0];
  if (!tokenRow) throw new Error("Invalid token");

  if (tokenRow.expires_at && new Date(tokenRow.expires_at) < new Date()) {
    throw new Error("Expired token");
  }

  const match = await bcrypt.compare(secret, tokenRow.token_hash);
  if (!match) throw new Error("Invalid token");

  // rotate
  await revokeRefreshTokenById(tokenId);

  const [userRows] = await pool.query(
    "SELECT id, email, role, name, plaza_id FROM users WHERE id = ? LIMIT 1",
    [tokenRow.user_id]
  );
  const user = userRows[0];
  if (!user) throw new Error("User not found");

  const payload = { userId: user.id, role: user.role, plazaId: user.plaza_id };
  const accessToken = generateAccessToken(payload);
  const newRefreshToken = await createRefreshToken(user.id);

  return {
    accessToken,
    refreshToken: newRefreshToken,
    user
  };
}


async function logout(refreshToken) {
  if (!refreshToken || !refreshToken.includes(".")) return;
  const [tokenId] = refreshToken.split(".", 2);
  await revokeRefreshTokenById(tokenId);
}

module.exports = { login, refresh, logout, findUserById, findUserByEmail };
