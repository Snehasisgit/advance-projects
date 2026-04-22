import { Router, Request, Response } from "express";
import { Chat } from "../models/Chat";

const router = Router();

// GET /api/chat
router.get("/", async (_req: Request, res: Response) => {
  const chats = await Chat.find().select("-messages").sort({ lastMessageTime: -1 });
  return res.json({ success: true, data: { chats } });
});

// GET /api/chat/:id
router.get("/:id", async (req: Request, res: Response) => {
  const chat = await Chat.findById(req.params.id);
  if (!chat) return res.status(404).json({ success: false, message: "Chat not found" });
  return res.json({ success: true, data: chat.messages });
});

export default router;
