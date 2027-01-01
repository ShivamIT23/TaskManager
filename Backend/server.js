const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");

dotenv.config();

// Fail fast in production if critical secrets/origins are missing
if (process.env.NODE_ENV === "production") {
  if (!process.env.JWT_SECRET) {
    console.error("FATAL: JWT_SECRET must be set in production");
    process.exit(1);
  }
  if (!process.env.FRONTEND_URL) {
    console.error("FATAL: FRONTEND_URL must be set in production");
    process.exit(1);
  }
}

const authRoutes = require("./routes/auth");
const orgRoutes = require("./routes/org");
const taskRoutes = require("./routes/task");
const notificationRoutes = require("./routes/notifications");
const adminRoutes = require("./routes/admin");
const setupSocket = require("./sockets");

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",")
      .map((s) => s.trim().replace(/\/+$/, ""))
      .filter(Boolean)
  : ["http://localhost:3000"];

const corsOptions = {
  origin: allowedOrigins,
  credentials: true,
};

const app = express();
app.use(cors(corsOptions));
app.use(express.json({ limit: "2mb" }));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/org", orgRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);

// 404 fallback for unknown API routes
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});

const server = http.createServer(app);
setupSocket(server, app);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`TaskSignOff API running on port ${PORT}`));
