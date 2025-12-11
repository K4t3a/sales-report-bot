import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./modules/auth/auth.routes";
import reportsRoutes from "./modules/reports/report.routes";
import usersRoutes from "./modules/users/user.routes";
import schedulesRoutes from "./modules/schedules/schedule.routes";
import logsRoutes from "./modules/logs/logs.routes";
import analyticsRoutes from "./modules/analytics/analytics.routes";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/schedules", schedulesRoutes);
app.use("/api/logs", logsRoutes);
app.use("/api/analytics", analyticsRoutes);
export default app;