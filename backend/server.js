// server.js
import express from "express";
import mysql from "mysql2";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Database connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "nathir26#",
  database: "report",
  port: 3306
});

db.connect(err => {
  if (err) console.error("❌ DB Connection failed:", err);
  else console.log("✅ Connected to MySQL database 'report'");
});

const PORT = 5000;

// ✅ Helper query function
function fetchQuery(res, query, params = []) {
  db.query(query, params, (err, results) => {
    if (err) {
      console.error("DB Error:", err.sqlMessage || err);
      res.status(500).json({ error: "Database query failed" });
    } else res.json(results);
  });
}

// ✅ Valid tables
const validTables = [
  "daily_summary",
  "driver_performance",
  "city_report",
  "customer_metrics",
  "service_quality",
  "payment_summary",
  "driver_incentives",
  "operational_efficiency",
  "marketing_roi",
  "financials"
];

// ✅ Dynamic endpoint for all tables + period
app.get("/api/:table/:period", (req, res) => {
  const { table, period } = req.params;
  if (!validTables.includes(table))
    return res.status(404).json({ error: "Invalid table name" });

  fetchQuery(res, `SELECT * FROM ${table} WHERE period = ?`, [period]);
});

// ✅ Root route
app.get("/", (_, res) => res.send("✅ API running"));

// ✅ Start server
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
