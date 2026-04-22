import { Router, Request, Response } from "express";
import { UserPlan } from "../models/UserPlan";

const router = Router();

// GET /api/user-plans/admin/statistics  (must be before /:id)
router.get("/admin/statistics", async (_req: Request, res: Response) => {
  const [total, active, disabled] = await Promise.all([
    UserPlan.countDocuments(),
    UserPlan.countDocuments({ disabled: false }),
    UserPlan.countDocuments({ disabled: true }),
  ]);
  return res.json({ success: true, data: { summary: { totalPlans: total, activePlans: active, disabledPlans: disabled } } });
});

// GET /api/user-plans/public/defaults  (must be before /:id)
router.get("/public/defaults", async (_req: Request, res: Response) => {
  const plans = await UserPlan.find({ isDefault: true });
  return res.json({ success: true, data: { plans } });
});

// GET /api/user-plans/user-type/:userType  (must be before /:id)
router.get("/user-type/:userType", async (req: Request, res: Response) => {
  const { includeDisabled = "false" } = req.query;
  const filter: Record<string, unknown> = { userType: req.params.userType };
  if (includeDisabled !== "true") filter.disabled = false;
  const plans = await UserPlan.find(filter);
  return res.json({ success: true, data: { plans } });
});

// GET /api/user-plans
router.get("/", async (req: Request, res: Response) => {
  const { page = 1, limit = 10, userType, disabled, sortBy = "updatedAt", sortOrder = "desc" } = req.query;
  const filter: Record<string, unknown> = {};
  if (userType) filter.userType = userType;
  if (disabled !== undefined) filter.disabled = disabled === "true";

  const sort: Record<string, 1 | -1> = { [String(sortBy)]: sortOrder === "asc" ? 1 : -1 };
  const pageNum = Number(page), limitNum = Number(limit);
  const [plans, total] = await Promise.all([
    UserPlan.find(filter).sort(sort).skip((pageNum - 1) * limitNum).limit(limitNum),
    UserPlan.countDocuments(filter),
  ]);
  return res.json({
    success: true,
    data: {
      plans,
      pagination: { currentPage: pageNum, totalPages: Math.ceil(total / limitNum), totalItems: total, hasNextPage: pageNum * limitNum < total, hasPrevPage: pageNum > 1 },
    },
  });
});

// GET /api/user-plans/:id
router.get("/:id", async (req: Request, res: Response) => {
  const plan = await UserPlan.findById(req.params.id);
  if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
  return res.json({ success: true, data: plan });
});

// POST /api/user-plans
router.post("/", async (req: Request, res: Response) => {
  const plan = await UserPlan.create(req.body);
  return res.status(201).json({ success: true, data: plan });
});

// PUT /api/user-plans/:id
router.put("/:id", async (req: Request, res: Response) => {
  const plan = await UserPlan.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
  return res.json({ success: true, data: plan });
});

// DELETE /api/user-plans/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const plan = await UserPlan.findByIdAndDelete(req.params.id);
  if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
  return res.json({ success: true, message: "Plan deleted" });
});

// PATCH /api/user-plans/:id/toggle-status
router.patch("/:id/toggle-status", async (req: Request, res: Response) => {
  const plan = await UserPlan.findById(req.params.id);
  if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
  plan.disabled = !plan.disabled;
  await plan.save();
  return res.json({ success: true, data: plan });
});

// PATCH /api/user-plans/:id/set-default
router.patch("/:id/set-default", async (req: Request, res: Response) => {
  const plan = await UserPlan.findById(req.params.id);
  if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
  await UserPlan.updateMany({ userType: plan.userType }, { isDefault: false });
  plan.isDefault = true;
  await plan.save();
  return res.json({ success: true, data: plan });
});

// POST /api/user-plans/:id/duplicate
router.post("/:id/duplicate", async (req: Request, res: Response) => {
  const original = await UserPlan.findById(req.params.id);
  if (!original) return res.status(404).json({ success: false, message: "Plan not found" });
  const { _id, ...data } = original.toObject();
  const copy = await UserPlan.create({ ...data, planName: req.body.planName || `${original.planName} (copy)`, isDefault: false });
  return res.status(201).json({ success: true, data: copy });
});

export default router;
