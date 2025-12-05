// const authService = require("../services/auth.service");

// async function login(req, res) {
//   try {
//     const { email, password } = req.body;
//     if (!email || !password) return res.status(400).json({ error: "email and password required" });

//     const result = await authService.login(email, password);
//     if (!result) return res.status(401).json({ error: "invalid credentials" });

//     const { user, accessToken, refreshToken } = result;
//     res.json({
//       user: { id: user.id, email: user.email, role: user.role, name: user.name, plaza_id: user.plaza_id },
//       accessToken,
//       refreshToken,
//       expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
//     });
//   } catch (err) {
//     console.error("login err", err);
//     res.status(500).json({ error: "internal_error" });
//   }
// }

// async function refresh(req, res) {
//   try {
//     const { refreshToken } = req.body;
//     if (!refreshToken) return res.status(400).json({ error: "refreshToken required" });

//     const result = await authService.refresh(refreshToken);
//     res.json({
//       accessToken: result.accessToken,
//       refreshToken: result.refreshToken,
//       user: { id: result.user.id, email: result.user.email, role: result.user.role, name: result.user.name },
//     });
//   } catch (err) {
//     console.error("refresh err", err);
//     res.status(401).json({ error: "invalid_refresh_token", message: err.message });
//   }
// }

// async function logout(req, res) {
//   try {
//     const { refreshToken } = req.body;
//     if (!refreshToken) return res.status(400).json({ error: "refreshToken required" });
//     await authService.logout(refreshToken);
//     res.json({ ok: true });
//   } catch (err) {
//     console.error("logout err", err);
//     res.status(500).json({ error: "internal_error" });
//   }
// }

// async function me(req, res) {
//   // req.user set by auth middleware
//   const user = req.user;
//   res.json({ user });
// }

// module.exports = { login, refresh, logout, me };




const authService = require("../services/auth.service");

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "email and password required" });

    const result = await authService.login(email, password);
    if (!result) return res.status(401).json({ error: "invalid credentials" });

    res.json({
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    });
  } catch (err) {
    console.error("login err", err);
    res.status(500).json({ error: "internal_error" });
  }
}

async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: "refreshToken required" });

    const result = await authService.refresh(refreshToken);
    res.json(result);
  } catch (err) {
    console.error("refresh err", err);
    res.status(401).json({ error: "invalid_refresh_token", message: err.message });
  }
}

async function logout(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: "refreshToken required" });
    await authService.logout(refreshToken);
    res.json({ ok: true });
  } catch (err) {
    console.error("logout err", err);
    res.status(500).json({ error: "internal_error" });
  }
}

async function me(req, res) {
  const user = req.user;
  res.json({ user });
}

module.exports = { login, refresh, logout, me };
