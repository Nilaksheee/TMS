require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const adminRoutes = require("./routes/admin.routes");
const authRoutes = require("./routes/auth.routes");
const plazaRoutes = require("./routes/plaza.routes");
const userRoutes = require("./routes/user.routes");
const attendanceRoutes = require("./routes/attendance.routes");
const managerRoutes = require("./routes/manager.routes");

const app = express();
const PORT = process.env.PORT || 5000;

/* ================= DEBUG (VERY IMPORTANT) ================= */

console.log("PROJECT ROOT (CWD) =>", process.cwd());
console.log(
  "UPLOADS FOLDER =>",
  path.join(process.cwd(), "uploads")
);

/* ================= MIDDLEWARE ================= */

app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true }));

/**
 * STATIC FILE SERVING (IMAGE FIX)
 * uploads folder MUST be at project root
 */
app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);

/* ================= ROUTES ================= */

app.use("/v1/admin", adminRoutes);
app.use("/v1/auth", authRoutes);
app.use("/v1/plazas", plazaRoutes);
app.use("/v1/plaza", plazaRoutes); // backward support
app.use("/v1/users", userRoutes);
app.use("/v1/attendance", attendanceRoutes);
app.use("/v1/manager", managerRoutes);

/* ================= BASE ROUTE ================= */

app.get("/", (req, res) => {
  res.json({
    status: true,
    data: { message: "API running..." },
  });
});

/* ================= SERVER START ================= */

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
