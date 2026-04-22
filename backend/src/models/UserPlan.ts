import { Schema, model, Document } from "mongoose";

export interface IUserPlan extends Document {
  planName: string;
  userType: "athlete" | "coach" | "agent";
  description: string;
  paymentType: "recurring" | "one_time";
  paymentInterval: "day" | "week" | "month" | "year";
  paymentAmount: number;
  oneTimeFee: number;
  allowedStorage: number;
  disabled: boolean;
  isDefault: boolean;
  features: string[];
  supportLevel: "basic" | "premium" | "enterprise";
  productId: string;
  priceId: string;
  subscribers: number;
}

const UserPlanSchema = new Schema<IUserPlan>(
  {
    planName: { type: String, required: true },
    userType: { type: String, enum: ["athlete", "coach", "agent"], required: true },
    description: { type: String, default: "" },
    paymentType: { type: String, enum: ["recurring", "one_time"], default: "recurring" },
    paymentInterval: { type: String, enum: ["day", "week", "month", "year"], default: "month" },
    paymentAmount: { type: Number, default: 0 },
    oneTimeFee: { type: Number, default: 0 },
    allowedStorage: { type: Number, default: 2147483648 },
    disabled: { type: Boolean, default: false },
    isDefault: { type: Boolean, default: false },
    features: [{ type: String }],
    supportLevel: { type: String, enum: ["basic", "premium", "enterprise"], default: "basic" },
    productId: { type: String, default: "" },
    priceId: { type: String, default: "" },
    subscribers: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const UserPlan = model<IUserPlan>("UserPlan", UserPlanSchema);
