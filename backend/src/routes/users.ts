import { Router, Request, Response } from "express";
import { User } from "../models/User";
import { Role } from "../models/Role";

const router = Router();

// GET /api/users
router.get("/", async (req: Request, res: Response) => {
  const { page = 1, limit = 20, role, status, search } = req.query;
  const filter: Record<string, unknown> = {};
  if (role && role !== "all") filter.role = role;
  if (status && status !== "all") filter.status = status;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }
  const pageNum = Number(page), limitNum = Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    User.countDocuments(filter),
  ]);
  return res.json({ success: true, data: { users, total } });
});

// POST /api/users
router.post("/", async (req: Request, res: Response) => {
  const { name, email, phone, role, location, status } = req.body;
  if (!name || !email || !phone || !role)
    return res.status(400).json({ success: false, message: "Name, email, phone and role are required" });

  const user = await User.create({ name, email, phone, role, location, status: status || "pending" });

  // bump role userCount
  await Role.updateOne({ name: role }, { $inc: { userCount: 1 } });

  return res.status(201).json({ success: true, data: user });
});

// PUT /api/users/:id
router.put("/:id", async (req: Request, res: Response) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  return res.json({ success: true, data: user });
});

// DELETE /api/users/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  await Role.updateOne({ name: user.role }, { $inc: { userCount: -1 } });
  return res.json({ success: true, message: "User deleted" });
});

// PATCH /api/users/:id/status
router.patch("/:id/status", async (req: Request, res: Response) => {
  const { status } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  return res.json({ success: true, data: user });
});

export default router;
