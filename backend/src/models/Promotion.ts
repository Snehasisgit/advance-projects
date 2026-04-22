import { Schema, model, Document } from "mongoose";

export interface IPromotion extends Document {
  name: string;
  couponId: string;
  description: string;
  starts_at: Date;
  expires_at: Date;
  usage_limit: number;
  limit_used: number;
  userType: "COACH" | "ATHLETE" | "AGENT" | "ALL";
  active: boolean;
}

const PromotionSchema = new Schema<IPromotion>(
  {
    name: { type: String, required: true },
    couponId: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
    starts_at: { type: Date, required: true },
    expires_at: { type: Date, required: true },
    usage_limit: { type: Number, default: 100 },
    limit_used: { type: Number, default: 0 },
    userType: { type: String, enum: ["COACH", "ATHLETE", "AGENT", "ALL"], default: "ALL" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Promotion = model<IPromotion>("Promotion", PromotionSchema);
