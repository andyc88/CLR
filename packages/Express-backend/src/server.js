import express from 'express';
import cors from 'cors';
import "dotenv/config";

import catalogRoutes from "./routes/catalogRoutes.js";
import libraryRoutes from "./routes/libraryRoutes.js";
import listeningHistoryRoutes from "./routes/listeningHistoryRoutes.js";
import collectionsRouter from "./routes/collections.js";

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json());
app.use("/api/catalog", catalogRoutes);
app.use("/api/library", libraryRoutes);
app.use("/api/listening-history", listeningHistoryRoutes);
app.use("/api/collections", collectionsRouter);

app.get("/api/health", (req, res) => {
    res.json({ message: "Backend is running" });
});

app.get("/", (req, res) => {
  res.json({ message: "AuxShare backend is running" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running on port ${PORT}`);
});