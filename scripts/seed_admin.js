
const pool = require("../src/config/db");
const { hash } = require("../src/utils/password");

async function seed() {
  try {
    const email = process.env.ADMIN_EMAIL || "admin@example.com";
    const password = process.env.ADMIN_PASSWORD || "admin123";
    const name = process.env.ADMIN_NAME || "Administrator";

    const passwordHash = await hash(password);

    // ensure at least one plaza exists
    const [plazas] = await pool.query("SELECT id FROM plazas LIMIT 1");
    let plazaId;
    if (plazas.length === 0) {
      const [res] = await pool.query("INSERT INTO plazas (name) VALUES (?)", ["Default Plaza"]);
      plazaId = res.insertId;
    } else {
      plazaId = plazas[0].id;
    }

    const [users] = await pool.query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (users.length > 0) {
      console.log("Admin already exists:", email);
      process.exit(0);
    }

    await pool.query(
      "INSERT INTO users (email, password_hash, name, role, plaza_id) VALUES (?, ?, ?, 'admin', ?)",
      [email, passwordHash, name, plazaId]
    );
    console.log("Admin created:", email, "password:", password);
    process.exit(0);
  } catch (err) {
    console.error("Seed error", err);
    process.exit(1);
  }
}

seed();



