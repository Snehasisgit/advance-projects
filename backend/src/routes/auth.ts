import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AdminUser } from "../models/AdminUser";
import { Role } from "../models/Role";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "coachable-dev-secret";

// POST /api/auth/login
router.post("/login", async (req: Request, res: Response) => {
  const { phoneNumber, password } = req.body;
  if (!phoneNumber || !password)
    return res.status(400).json({ success: false, message: "Phone number and password are required" });

  const user = await AdminUser.findOne({ phoneNumber: String(phoneNumber) });
  if (!user || !bcrypt.compareSync(password, user.passwordHash))
    return res.status(401).json({ success: false, message: "Invalid credentials" });

  const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
  return res.json({ success: true, data: { token, user: { id: user._id, name: user.name, role: user.role, phoneNumber: user.phoneNumber } } });
});

// POST /api/auth/change-password
router.post("/change-password", async (req: Request, res: Response) => {
  const { phoneNumber, currentPassword, newPassword } = req.body;
  if (!phoneNumber || !currentPassword || !newPassword)
    return res.status(400).json({ success: false, message: "All fields are required" });

  if (newPassword.length < 8)
    return res.status(400).json({ success: false, message: "New password must be at least 8 characters" });

  const user = await AdminUser.findOne({ phoneNumber: String(phoneNumber) });
  if (!user || !bcrypt.compareSync(currentPassword, user.passwordHash))
    return res.status(401).json({ success: false, message: "Current password is incorrect" });

  user.passwordHash = bcrypt.hashSync(newPassword, 10);
  await user.save();
  return res.json({ success: true, message: "Password changed successfully" });
});
router.get("/user-stats", async (_req: Request, res: Response) => {
  const roles = await Role.find();
  const totalUsers = roles.reduce((s, r) => s + r.userCount, 0);
  return res.json({
    success: true,
    data: {
      stats: [
        { title: "Total Users", value: String(totalUsers), description: "All registered users", icon: "Users", trend: "+0%" },
        { title: "Active Roles", value: String(roles.length), description: "Platform roles defined", icon: "UserCheck", trend: "+0%" },
        { title: "Coaches", value: String(roles.find(r => r.name === "COACH")?.userCount ?? 0), description: "Registered coaches", icon: "UserCheck", trend: "+0%" },
        { title: "Athletes", value: String(roles.find(r => r.name === "ATHLETE")?.userCount ?? 0), description: "Registered athletes", icon: "Users", trend: "+0%" },
      ],
    },
  });
});

export default router;
