// require("dotenv").config();
// const express = require("express");
// const cors = require("cors");
// const path = require("path");

// const authRoutes = require("./routes/auth.routes");
// const employeeRoutes = require("./routes/employee.routes");


// const app = express();
// const PORT = process.env.PORT || 5000;

// app.use(cors());
// app.use(express.json());

// app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// app.use("/v1/auth", authRoutes);
// app.use("/v1/employees", employeeRoutes);


// app.get("/", (req, res) => res.json({ message: "Server is Running" }));

// app.listen(PORT, () => console.log("Server running on " + PORT));



require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth.routes");
const plazaRoutes = require("./routes/plaza.routes");
const userRoutes = require("./routes/user.routes");
const employeeRoutes = require("./routes/employee.routes");
const attendanceRoutes = require("./routes/attendance.routes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.use("/v1/auth", authRoutes);
app.use("/v1/plazas", plazaRoutes);
app.use("/v1/users", userRoutes);
app.use("/v1/employees", employeeRoutes);
app.use("/v1/attendance", attendanceRoutes);

app.get("/", (req, res) => res.json({ message: "API running..." }));

app.listen(PORT, () => console.log(`Server running on ${PORT}`));
