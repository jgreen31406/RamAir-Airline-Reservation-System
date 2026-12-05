const bcrypt = require("bcryptjs");
const pool = require("./db");

(async () => {
  const email = (process.argv[2] || "admin@ramair.test").toLowerCase();
  const password = process.argv[3] || "Admin123!";
  const hash = await bcrypt.hash(password, 10);

  await pool.execute(
    `INSERT INTO users (first_name, last_name, email, password_hash, role)
     VALUES ('Demo', 'Admin', ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash), role='admin'`,
    [email, hash]
  );

  console.log(`Admin ready: ${email}`);
  await pool.end();
})().catch(err => {
  console.error(err);
  process.exit(1);
});
