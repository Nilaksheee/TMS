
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

// Middleware
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Routes
app.use("/v1/admin", adminRoutes);
app.use("/v1/auth", authRoutes);
app.use("/v1/plazas", plazaRoutes);
app.use("/v1/users", userRoutes);
app.use("/v1/attendance", attendanceRoutes);
app.use("/v1/manager", managerRoutes);
// Base route
app.get("/", (req, res) =>
  res.json({ status: true, data: { message: "API running..." } })
);
app.use("/v1/plaza", plazaRoutes);

// Server start
app.listen(PORT, () => console.log(`Server running on ${PORT}`));





