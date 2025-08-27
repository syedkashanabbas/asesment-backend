import pool from "./config/db.js";
import bcrypt from "bcrypt";

async function seed() {
  const connection = await pool.getConnection();
  try {
    console.log("🌱 Seeding database...");

    // create tenants
    await connection.query(`
      CREATE TABLE IF NOT EXISTS tenants (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // create roles
    await connection.query(`
      CREATE TABLE IF NOT EXISTS roles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name ENUM('SuperAdmin','Admin','Manager','User') NOT NULL UNIQUE
      )
    `);

    // create users
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NULL,
        role_id INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
        FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT
      )
    `);

    // create notifications
    await connection.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // insert roles
    const [roles] = await connection.query("SELECT COUNT(*) AS count FROM roles");
    if (roles[0].count === 0) {
      await connection.query(`
        INSERT INTO roles (name) VALUES
        ('SuperAdmin'), ('Admin'), ('Manager'), ('User')
      `);
      console.log("✅ Roles inserted");
    }

    // insert Super Admin
    const [users] = await connection.query("SELECT COUNT(*) AS count FROM users");
    if (users[0].count === 0) {
      const hashedPassword = await bcrypt.hash("supersecret", 10);
      await connection.query(`
        INSERT INTO users (tenant_id, role_id, name, email, password)
        VALUES (NULL, 1, 'Super Admin', 'superadmin@example.com', ?)
      `, [hashedPassword]);
      console.log("✅ Super Admin created (email: superadmin@example.com, pass: supersecret)");
    }

    console.log("🌱 Seeding complete");
  } catch (err) {
    console.error("❌ Seeding failed:", err);
  } finally {
    connection.release();
    process.exit();
  }
}

seed();
