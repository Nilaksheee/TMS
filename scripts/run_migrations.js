/**
 * Run all .sql files in migrations/ in lexicographic order
 * Usage: node scripts/run_migrations.js
 */
require("dotenv").config();
const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");

async function run() {
  try {
    // 1) Connect WITHOUT database to ensure DB exists
    const rootConn = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });

    // Create DB if not exists
    await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`);
    console.log(" Database ensured:", process.env.DB_NAME);

    await rootConn.end();

    // 2) Now create pool WITH DB selected
    const pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      multipleStatements: true, // allow multiple SQL statements
    });

    const migDir = path.join(__dirname, "..", "migrations");
    const files = fs.readdirSync(migDir).filter(f => f.endsWith(".sql")).sort();

    for (const file of files) {
      const fullPath = path.join(migDir, file);
      const sql = fs.readFileSync(fullPath, "utf8");

      console.log("➡ Running migration:", file);

      // Execute entire SQL file at once
      await pool.query(sql);
    }

    console.log(" All migrations completed.");
    process.exit(0);

  } catch (err) {
    console.error(" Migration error:", err);
    process.exit(1);
  }
}

run();




// require("dotenv").config();
// const mysql = require("mysql2/promise");
// const fs = require("fs");
// const path = require("path");

// async function run() {
//   try {
//     const rootConn = await mysql.createConnection({
//       host: process.env.DB_HOST,
//       user: process.env.DB_USER,
//       password: process.env.DB_PASSWORD,
//     });

//     await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`);
//     console.log("Database ensured:", process.env.DB_NAME);
//     await rootConn.end();

//     const pool = mysql.createPool({
//       host: process.env.DB_HOST,
//       user: process.env.DB_USER,
//       password: process.env.DB_PASSWORD,
//       database: process.env.DB_NAME,
//       multipleStatements: true,
//     });

//     const migDir = path.join(__dirname, "..", "migrations");
//     const files = fs.readdirSync(migDir).filter(f => f.endsWith(".sql")).sort();

//     for (const file of files) {
//       console.log("Running:", file);
//       const sql = fs.readFileSync(path.join(migDir, file), "utf8");
//       await pool.query(sql);
//     }

//     console.log("Migrations completed.");
//     process.exit(0);
//   } catch (err) {
//     console.error("Migration error:", err);
//     process.exit(1);
//   }
// }

// run();
