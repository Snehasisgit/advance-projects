import { Router, Request, Response } from "express";
import { NotificationSettings } from "../models/NotificationSettings";

const router = Router();

// GET /api/notifications/defaults/coach
router.get("/defaults/coach", async (_req: Request, res: Response) => {
  const doc = await NotificationSettings.findOne({ userType: "coach" });
  return res.json({ success: true, data: doc?.settings ?? {} });
});

// PUT /api/notifications/defaults/coach
router.put("/defaults/coach", async (req: Request, res: Response) => {
  const doc = await NotificationSettings.findOneAndUpdate(
    { userType: "coach" },
    { settings: req.body },
    { new: true, upsert: true }
  );
  return res.json({ success: true, data: doc.settings });
});

// GET /api/notifications/defaults/athlete
router.get("/defaults/athlete", async (_req: Request, res: Response) => {
  const doc = await NotificationSettings.findOne({ userType: "athlete" });
  return res.json({ success: true, data: doc?.settings ?? {} });
});

// PUT /api/notifications/defaults/athlete
router.put("/defaults/athlete", async (req: Request, res: Response) => {
  const doc = await NotificationSettings.findOneAndUpdate(
    { userType: "athlete" },
    { settings: req.body },
    { new: true, upsert: true }
  );
  return res.json({ success: true, data: doc.settings });
});

export default router;
