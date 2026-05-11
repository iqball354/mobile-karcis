import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-123";

// --- DATABASE CONNECTION ---
let pool: mysql.Pool;

async function initDb() {
  const connectionConfig: mysql.PoolOptions = {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "karcis_wisata",
    port: parseInt(process.env.DB_PORT || "3306"),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ssl: process.env.DB_SSL_CA ? { ca: process.env.DB_SSL_CA } : undefined
  };

  pool = mysql.createPool(connectionConfig);

  // Create tables if they don't exist
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('admin', 'kasir') NOT NULL,
      phone VARCHAR(20),
      is_active TINYINT(1) DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS tickets (
      id INT AUTO_INCREMENT PRIMARY KEY,
      ticket_code VARCHAR(50) UNIQUE NOT NULL,
      created_by INT NOT NULL,
      visitor_name VARCHAR(255) NOT NULL,
      visitor_phone VARCHAR(20) NOT NULL,
      visit_date DATE NOT NULL,
      adult_count INT NOT NULL,
      child_count INT NOT NULL,
      adult_price INT NOT NULL,
      child_price INT NOT NULL,
      total_price INT NOT NULL,
      status ENUM('valid', 'used', 'expired', 'cancelled') DEFAULT 'valid',
      qr_code TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    ) ENGINE=InnoDB;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ticket_scans (
      id INT AUTO_INCREMENT PRIMARY KEY,
      ticket_id INT NOT NULL,
      scanned_by INT NOT NULL,
      scanned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      notes TEXT,
      FOREIGN KEY (ticket_id) REFERENCES tickets(id),
      FOREIGN KEY (scanned_by) REFERENCES users(id)
    ) ENGINE=InnoDB;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      \`key\` VARCHAR(255) UNIQUE NOT NULL,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;
  `);

  // Seeding
  const [userRows]: any = await pool.query("SELECT count(*) as count FROM users");
  if (userRows[0].count === 0) {
    const adminPassword = bcrypt.hashSync("admin123", 10);
    const kasirPassword = bcrypt.hashSync("kasir123", 10);
    
    await pool.execute("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", [
      "Admin Wisata", "admin@wisata.com", adminPassword, "admin"
    ]);
    await pool.execute("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", [
      "Kasir Utama", "kasir@wisata.com", kasirPassword, "kasir"
    ]);
  }

  const [settingsRows]: any = await pool.query("SELECT count(*) as count FROM settings");
  if (settingsRows[0].count === 0) {
    const defaultSettings = [
      { key: "site_name", value: "Paradiso Waterpark" },
      { key: "site_address", value: "Jl. Wisata Indah No. 123, Bogor" },
      { key: "site_phone", value: "08123456789" },
      { key: "site_hours", value: "08:00 - 17:00" },
      { key: "price_adult", value: "50000" },
      { key: "price_child", value: "25000" }
    ];
    for (const s of defaultSettings) {
      await pool.execute("INSERT INTO settings (`key`, value) VALUES (?, ?)", [s.key, s.value]);
    }
  }
}

// --- AUTH MIDDLEWARE ---
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

function adminOnly(req: any, res: any, next: any) {
  if (req.user.role !== 'admin') return res.status(403).json({ message: "Akses ditolak. Khusus Admin." });
  next();
}

// --- APP SETUP ---
async function startServer() {
  try {
    await initDb();
  } catch (err) {
    console.error("Failed to connect to MySQL database:", err);
    // Continue anyway or exit? If DB fails, the app is useless.
    // In dev, let's keep going so user can see errors or configure DB.
  }

  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API ROUTES ---

  // Auth
  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    try {
      const [rows]: any = await pool.execute("SELECT * FROM users WHERE email = ? AND is_active = 1", [email]);
      const user = rows[0];

      if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ message: "Email atau password salah" });
      }

      const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
      res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  // Settings
  app.get("/api/settings", async (req, res) => {
    try {
      const [rows]: any = await pool.query("SELECT * FROM settings");
      const settingsMap = rows.reduce((acc: any, row: any) => {
        acc[row.key] = row.value;
        return acc;
      }, {});
      res.json(settingsMap);
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.put("/api/settings", authenticateToken, adminOnly, async (req, res) => {
    const updates = req.body; // { key: value, ... }
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      for (const [key, value] of Object.entries(updates)) {
        await connection.execute("UPDATE settings SET value = ? WHERE `key` = ?", [String(value), key]);
      }
      await connection.commit();
      res.json({ message: "Pengaturan berhasil diperbarui" });
    } catch (err) {
      await connection.rollback();
      res.status(500).json({ message: "Database error" });
    } finally {
      connection.release();
    }
  });

  // Tickets
  app.post("/api/tickets", authenticateToken, async (req, res) => {
    const { visitor_name, visitor_phone, visit_date, adult_count, child_count } = req.body;
    
    try {
      const [settingsRows]: any = await pool.query("SELECT `key`, value FROM settings WHERE `key` IN ('price_adult', 'price_child')");
      const prices = settingsRows.reduce((acc: any, s: any) => ({ ...acc, [s.key]: parseInt(s.value) }), { price_adult: 0, price_child: 0 });

      const adult_price = prices.price_adult;
      const child_price = prices.price_child;
      const total_price = (adult_count * adult_price) + (child_count * child_price);
      
      const ticket_code = "TKT-" + Date.now() + "-" + randomBytes(2).toString('hex').toUpperCase();

      const [result]: any = await pool.execute(`
        INSERT INTO tickets (ticket_code, created_by, visitor_name, visitor_phone, visit_date, adult_count, child_count, adult_price, child_price, total_price, qr_code)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [ticket_code, req.user.id, visitor_name, visitor_phone, visit_date, adult_count, child_count, adult_price, child_price, total_price, ticket_code]);

      res.json({ id: result.insertId, ticket_code, total_price });
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.get("/api/tickets", authenticateToken, async (req, res) => {
    const { date, status, search, limit = 50 } = req.query;
    let query = "SELECT t.*, u.name as cashier_name FROM tickets t JOIN users u ON t.created_by = u.id WHERE 1=1";
    const params: any[] = [];

    if (date) {
      query += " AND visit_date = ?";
      params.push(date);
    }
    if (status && status !== 'all') {
      query += " AND status = ?";
      params.push(status);
    }
    if (search) {
      query += " AND (visitor_name LIKE ? OR ticket_code LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    if (req.user.role === 'kasir' && !req.query.all) {
       // MySQL uses CURDATE() for current date
       query += " AND visit_date = CURDATE()";
       query += " AND created_by = ?";
       params.push(req.user.id);
    }

    query += " ORDER BY t.created_at DESC LIMIT ?";
    params.push(parseInt(limit as string));

    try {
      const [tickets] = await pool.execute(query, params);
      res.json(tickets);
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.get("/api/tickets/:id", authenticateToken, async (req, res) => {
    try {
      const [rows]: any = await pool.execute(`
        SELECT t.*, u.name as cashier_name 
        FROM tickets t 
        JOIN users u ON t.created_by = u.id 
        WHERE t.id = ? OR t.ticket_code = ?
      `, [req.params.id, req.params.id]);
      
      const ticket = rows[0];
      if (!ticket) return res.status(404).json({ message: "Tiket tidak ditemukan" });
      res.json(ticket);
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.post("/api/tickets/scan", authenticateToken, async (req, res) => {
    const { code } = req.body;
    try {
      const [rows]: any = await pool.execute("SELECT * FROM tickets WHERE ticket_code = ?", [code]);
      const ticket = rows[0];

      if (!ticket) return res.status(404).json({ status: "error", message: "Tiket tidak ditemukan" });

      if (ticket.status === 'used') {
        const [scanRows]: any = await pool.execute("SELECT scanned_at FROM ticket_scans WHERE ticket_id = ? ORDER BY scanned_at ASC LIMIT 1", [ticket.id]);
        return res.json({ 
          status: "already_used", 
          message: "Tiket sudah digunakan", 
          ticket,
          scanned_at: scanRows[0]?.scanned_at 
        });
      }

      if (ticket.status !== 'valid') {
        return res.json({ status: "invalid", message: "Tiket tidak valid atau sudah dibatalkan", ticket });
      }

      await pool.execute("UPDATE tickets SET status = 'used' WHERE id = ?", [ticket.id]);
      await pool.execute("INSERT INTO ticket_scans (ticket_id, scanned_by) VALUES (?, ?)", [ticket.id, req.user.id]);

      res.json({ status: "valid", message: "Tiket berhasil divalidasi", ticket });
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.patch("/api/tickets/:id/cancel", authenticateToken, adminOnly, async (req, res) => {
    try {
      await pool.execute("UPDATE tickets SET status = 'cancelled' WHERE id = ?", [req.params.id]);
      res.json({ message: "Tiket berhasil dibatalkan" });
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  // Reports
  app.get("/api/dashboard/stats", authenticateToken, adminOnly, async (req, res) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const firstDayMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

      const [vtRows]: any = await pool.execute("SELECT SUM(adult_count + child_count) as total FROM tickets WHERE visit_date = ? AND status != 'cancelled'", [today]);
      const [itRows]: any = await pool.execute("SELECT SUM(total_price) as total FROM tickets WHERE visit_date = ? AND status != 'cancelled'", [today]);
      const [vmRows]: any = await pool.execute("SELECT SUM(adult_count + child_count) as total FROM tickets WHERE visit_date >= ? AND status != 'cancelled'", [firstDayMonth]);
      const [imRows]: any = await pool.execute("SELECT SUM(total_price) as total FROM tickets WHERE visit_date >= ? AND status != 'cancelled'", [firstDayMonth]);

      const stats = {
        visitors_today: vtRows[0].total || 0,
        income_today: itRows[0].total || 0,
        visitors_month: vmRows[0].total || 0,
        income_month: imRows[0].total || 0,
      };

      const [chartData] = await pool.query(`
        SELECT visit_date, SUM(adult_count + child_count) as visitors, SUM(total_price) as income
        FROM tickets
        WHERE visit_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) AND status != 'cancelled'
        GROUP BY visit_date
        ORDER BY visit_date ASC
      `);

      res.json({ stats, chartData });
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.get("/api/reports/visitors", authenticateToken, adminOnly, async (req, res) => {
    const { start_date, end_date } = req.query;
    try {
      const query = `
        SELECT visit_date, SUM(adult_count) as adult, SUM(child_count) as child, 
               SUM(adult_count + child_count) as total_visitors, SUM(total_price) as income
        FROM tickets
        WHERE visit_date BETWEEN ? AND ? AND status != 'cancelled'
        GROUP BY visit_date
        ORDER BY visit_date DESC
      `;
      const [report] = await pool.execute(query, [start_date, end_date]);
      res.json(report);
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  // User/Cashier Management
  app.get("/api/users/cashiers", authenticateToken, adminOnly, async (req, res) => {
    try {
      const [cashiers] = await pool.query("SELECT id, name, email, role, is_active FROM users WHERE role = 'kasir'");
      res.json(cashiers);
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.post("/api/users/cashiers", authenticateToken, adminOnly, async (req, res) => {
    const { name, email, password } = req.body;
    const hashed = bcrypt.hashSync(password, 10);
    try {
      await pool.execute("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'kasir')", [name, email, hashed]);
      res.json({ message: "Kasir berhasil ditambahkan" });
    } catch (e) {
      res.status(400).json({ message: "Email sudah digunakan" });
    }
  });

  app.delete("/api/users/cashiers/:id", authenticateToken, adminOnly, async (req, res) => {
    try {
      await pool.execute("DELETE FROM users WHERE id = ? AND role = 'kasir'", [req.params.id]);
      res.json({ message: "Kasir berhasil dihapus" });
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.post("/api/users/cashiers/:id/reset-password", authenticateToken, adminOnly, async (req, res) => {
    const { password } = req.body;
    const hashed = bcrypt.hashSync(password, 10);
    try {
      await pool.execute("UPDATE users SET password = ? WHERE id = ? AND role = 'kasir'", [hashed, req.params.id]);
      res.json({ message: "Password berhasil direset" });
    } catch (err) {
      res.status(500).json({ message: "Database error" });
    }
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
