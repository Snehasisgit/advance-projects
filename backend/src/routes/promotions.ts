import { Router, Request, Response } from "express";
import { Promotion } from "../models/Promotion";

const router = Router();

// GET /api/promotions/admin/statistics  (before /:id)
router.get("/admin/statistics", async (_req: Request, res: Response) => {
  const now = new Date();
  const [total, active, expired] = await Promise.all([
    Promotion.countDocuments(),
    Promotion.countDocuments({ active: true, expires_at: { $gte: now } }),
    Promotion.countDocuments({ expires_at: { $lt: now } }),
  ]);
  return res.json({ success: true, data: { total, active, expired } });
});

// GET /api/promotions/public/active  (before /:id)
router.get("/public/active", async (req: Request, res: Response) => {
  const now = new Date();
  const filter: Record<string, unknown> = { active: true, expires_at: { $gte: now }, starts_at: { $lte: now } };
  if (req.query.userType) filter.$or = [{ userType: req.query.userType }, { userType: "ALL" }];
  const promotions = await Promotion.find(filter);
  return res.json({ success: true, data: { promotions } });
});

// GET /api/promotions/public/code/:code  (before /:id)
router.get("/public/code/:code", async (req: Request, res: Response) => {
  const promo = await Promotion.findOne({ couponId: req.params.code });
  if (!promo) return res.status(404).json({ success: false, message: "Promotion not found" });
  return res.json({ success: true, data: promo });
});

// GET /api/promotions
router.get("/", async (req: Request, res: Response) => {
  const { page = 1, limit = 10, search, userType, isActive, expired, sortBy = "createdAt", sortOrder = "desc" } = req.query;
  const filter: Record<string, unknown> = {};
  const now = new Date();
  if (search) filter.$or = [{ name: { $regex: search, $options: "i" } }, { couponId: { $regex: search, $options: "i" } }];
  if (userType) filter.userType = userType;
  if (isActive === "true") filter.active = true;
  if (expired === "true") filter.expires_at = { $lt: now };

  const sort: Record<string, 1 | -1> = { [String(sortBy)]: sortOrder === "asc" ? 1 : -1 };
  const pageNum = Number(page), limitNum = Number(limit);
  const [promotions, total] = await Promise.all([
    Promotion.find(filter).sort(sort).skip((pageNum - 1) * limitNum).limit(limitNum),
    Promotion.countDocuments(filter),
  ]);
  return res.json({
    success: true,
    data: {
      promotions,
      pagination: { currentPage: pageNum, totalPages: Math.ceil(total / limitNum), totalItems: total, hasNextPage: pageNum * limitNum < total, hasPrevPage: pageNum > 1 },
    },
  });
});

// GET /api/promotions/:id
router.get("/:id", async (req: Request, res: Response) => {
  const promo = await Promotion.findById(req.params.id);
  if (!promo) return res.status(404).json({ success: false, message: "Promotion not found" });
  return res.json({ success: true, data: promo });
});

// POST /api/promotions
router.post("/", async (req: Request, res: Response) => {
  const promo = await Promotion.create(req.body);
  return res.status(201).json({ success: true, data: promo });
});

// PUT /api/promotions/:id
router.put("/:id", async (req: Request, res: Response) => {
  const promo = await Promotion.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!promo) return res.status(404).json({ success: false, message: "Promotion not found" });
  return res.json({ success: true, data: promo });
});

// DELETE /api/promotions/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const promo = await Promotion.findByIdAndDelete(req.params.id);
  if (!promo) return res.status(404).json({ success: false, message: "Promotion not found" });
  return res.json({ success: true, message: "Promotion deleted" });
});

// PATCH /api/promotions/:id/toggle-status
router.patch("/:id/toggle-status", async (req: Request, res: Response) => {
  const promo = await Promotion.findById(req.params.id);
  if (!promo) return res.status(404).json({ success: false, message: "Promotion not found" });
  promo.active = !promo.active;
  await promo.save();
  return res.json({ success: true, data: promo });
});

// POST /api/promotions/use/:code
router.post("/use/:code", async (req: Request, res: Response) => {
  const promo = await Promotion.findOne({ couponId: req.params.code });
  if (!promo) return res.status(404).json({ success: false, message: "Promotion not found" });
  if (promo.limit_used >= promo.usage_limit) return res.status(400).json({ success: false, message: "Usage limit reached" });
  promo.limit_used += 1;
  await promo.save();
  return res.json({ success: true, data: promo });
});

// POST /api/promotions/:id/duplicate
router.post("/:id/duplicate", async (req: Request, res: Response) => {
  const original = await Promotion.findById(req.params.id);
  if (!original) return res.status(404).json({ success: false, message: "Promotion not found" });
  const { _id, ...data } = original.toObject();
  const copy = await Promotion.create({ ...data, couponId: req.body.coupon_code || `${original.couponId}_copy`, name: req.body.name || `${original.name} (copy)`, limit_used: 0 });
  return res.status(201).json({ success: true, data: copy });
});

// PUT /api/promotions/bulk/update
router.put("/bulk/update", async (req: Request, res: Response) => {
  const { promotionIds, updates } = req.body;
  await Promotion.updateMany({ _id: { $in: promotionIds } }, updates);
  return res.json({ success: true, message: "Bulk update complete" });
});

export default router;
