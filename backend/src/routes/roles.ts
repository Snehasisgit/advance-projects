import { Router, Request, Response } from "express";
import { Role } from "../models/Role";

const router = Router();

// GET /api/roles
router.get("/", async (_req: Request, res: Response) => {
  const roles = await Role.find().sort({ name: 1 });
  return res.json({ success: true, data: { roles } });
});

export default router;
