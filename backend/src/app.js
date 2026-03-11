const express = require("express");
const path = require("path");
const cors = require("cors");
const healthRoutes = require("./routes/healthRoutes");
const taskRoutes = require("./routes/taskRoutes");
const collaborationRoutes = require("./routes/collaborationRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const documentRoutes = require("./routes/documentRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();
const frontendDir = path.join(__dirname, "../../frontend");
const uploadsDir = path.join(__dirname, "../../uploads");

app.use(cors());
app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/collab", collaborationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/documents", documentRoutes);
app.use("/uploads", express.static(uploadsDir));

app.use(express.static(frontendDir, { index: false }));
app.get("/", (req, res) => res.sendFile(path.join(frontendDir, "landing.html")));
app.get("/login", (req, res) => res.sendFile(path.join(frontendDir, "login.html")));
app.get("/signup", (req, res) => res.sendFile(path.join(frontendDir, "signup.html")));
app.get("/forgot-password", (req, res) => res.sendFile(path.join(frontendDir, "forgot-password.html")));
app.get("/app", (req, res) => res.sendFile(path.join(frontendDir, "app.html")));
app.get("/collaboration", (req, res) => res.sendFile(path.join(frontendDir, "index.html")));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return next();
  }
  return res.redirect("/");
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
