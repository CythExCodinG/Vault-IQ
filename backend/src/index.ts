import "dotenv/config";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
delete process.env.AUTH_URL; // Force Auth.js to rely on trustHost and dynamically determine basePath

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: function (origin, callback) {
    callback(null, true);
  },
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

import authRouter from "./routes/auth";
import apiRouter from "./routes/api";

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "VaultIQ API is running" });
});

app.use("/api/auth", (req, res, next) => {
  console.log("Auth Request:", { originalUrl: req.originalUrl, path: req.path, baseUrl: req.baseUrl });
  next();
}, authRouter);

app.use("/api", apiRouter);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
