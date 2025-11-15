const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

dotenv.config();

const app = express();

// Security middlewares
app.use(helmet());

// Basic rate limiter for API
const limiter = rateLimit({ windowMs: 60 * 1000, max: 120 }); // 120 requests per minute
app.use(limiter);

// CORS: limit origin via env or allow all in dev
const allowedOrigin = process.env.FRONTEND_ORIGIN || process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3000";
app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (server-to-server or curl)
      if (!origin) return callback(null, true);
      if (allowedOrigin === "*" || origin === allowedOrigin) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json());

const tasksRouter = require("./routes/tasks");
const projectsRouter = require("./routes/projects");
const authRouter = require("./routes/auth");
const usersRouter = require("./routes/users");

// initialize models / sequelize
const models = require("./models");

app.use("/api/tasks", tasksRouter);
app.use("/api/projects", projectsRouter);
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);

app.get("/api/health", (req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV || "development" });
});

app.post("/api/clear", async (req, res) => {
  // convenience endpoint to clear all data in Sequelize DB
  try {
    await models.Task.destroy({ where: {} });
    await models.Project.destroy({ where: {} });
    res.status(204).send();
  } catch (err) {
    console.error('Error clearing DB', err);
    res.status(500).json({ error: 'failed to clear' });
  }
});

const port = process.env.PORT || 4000;
let server;

async function start() {
  try {
    await models.sequelize.authenticate();
    await models.sequelize.sync({ alter: true });
    server = app.listen(port, () => {
      console.log(`Backend listening on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Failed to start server - DB error:', err);
    process.exit(1);
  }
}

start();

// graceful shutdown
function shutdown() {
  console.log("Shutting down...");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
