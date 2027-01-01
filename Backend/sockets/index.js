const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const { hasPermission } = require("../utils/permissions");

const userSockets = new Map();

function getAllowedOrigins() {
  if (process.env.FRONTEND_URL) {
    return process.env.FRONTEND_URL.split(",")
      .map((s) => s.trim().replace(/\/+$/, ""))
      .filter(Boolean);
  }
  return ["http://localhost:3000"];
}

function setupSocket(server, app) {
  const io = new Server(server, {
    cors: {
      origin: getAllowedOrigins(),
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("No token provided"));

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = payload.userId;
      socket.organizationId = payload.organizationId;
      socket.role = payload.role;
      next();
    } catch {
      return next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.userId;
    const orgId = socket.organizationId;

    userSockets.set(userId, socket.id);
    socket.join(`user:${userId}`);
    if (orgId && hasPermission(socket.role, "task:read-all")) {
      // Only roles permitted to read all org tasks join the org broadcast room
      socket.join(`org:${orgId}:readers`);
    }

    socket.on("disconnect", () => {
      if (userSockets.get(userId) === socket.id) {
        userSockets.delete(userId);
      }
    });
  });

  app.set("io", io);
  app.set("userSockets", userSockets);
}

module.exports = setupSocket;
