import express from "express";
import cors from "cors";
import { connectDB } from "./db";
import { seedDatabase } from "./seed";

import authRoutes from "./routes/auth";
import rolesRoutes from "./routes/roles";
import userPlansRoutes from "./routes/userPlans";
import promotionsRoutes from "./routes/promotions";
import chatRoutes from "./routes/chat";
import queriesRoutes from "./routes/queries";
import notificationsRoutes from "./routes/notifications";
import usersRoutes from "./routes/users";

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({ origin: ["http://localhost:3000", "http://localhost:3001"], credentials: true }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/roles", rolesRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/user-plans", userPlansRoutes);
app.use("/api/promotions", promotionsRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/queries", queriesRoutes);
app.use("/api/notifications", notificationsRoutes);

app.get("/api/health", (_req, res) => res.json({ success: true, message: "Coachable backend running" }));

async function start() {
  await connectDB();
  await seedDatabase();
  app.listen(PORT, () => {
    console.log(`\n🚀 Coachable backend running at http://localhost:${PORT}\n`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
