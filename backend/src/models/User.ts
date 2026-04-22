import { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  phone: string;
  role: "COACH" | "ATHLETE" | "AGENT";
  status: "active" | "inactive" | "pending";
  location: string;
  verified: boolean;
  avatar?: string;
  lastActive: string;
  stats: {
    sessions: number;
    earnings: number;
    rating: number;
    reviews: number;
  };
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    role: { type: String, enum: ["COACH", "ATHLETE", "AGENT"], required: true },
    status: { type: String, enum: ["active", "inactive", "pending"], default: "pending" },
    location: { type: String, default: "" },
    verified: { type: Boolean, default: false },
    avatar: { type: String },
    lastActive: { type: String, default: "Just now" },
    stats: {
      sessions: { type: Number, default: 0 },
      earnings: { type: Number, default: 0 },
      rating: { type: Number, default: 0 },
      reviews: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

export const User = model<IUser>("User", UserSchema);
