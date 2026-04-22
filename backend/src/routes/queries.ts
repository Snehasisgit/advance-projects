import { Router, Request, Response } from "express";
import { Query } from "../models/Query";

const router = Router();

// GET /api/queries
router.get("/", async (_req: Request, res: Response) => {
  const queries = await Query.find().sort({ createdAt: -1 });
  return res.json({ success: true, data: { queries } });
});

// POST /api/queries/:id/reply
router.post("/:id/reply", async (req: Request, res: Response) => {
  const query = await Query.findByIdAndUpdate(req.params.id, { sentReply: true }, { new: true });
  if (!query) return res.status(404).json({ success: false, message: "Query not found" });
  return res.json({ success: true, message: "Reply sent successfully" });
});

export default router;
