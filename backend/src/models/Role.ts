import { Schema, model, Document } from "mongoose";

export interface IRole extends Document {
  name: string;
  displayName: string;
  description: string;
  userCount: number;
  permissions: string[];
  isActive: boolean;
}

const RoleSchema = new Schema<IRole>(
  {
    name: { type: String, required: true, unique: true },
    displayName: { type: String, required: true },
    description: { type: String, default: "" },
    userCount: { type: Number, default: 0 },
    permissions: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Role = model<IRole>("Role", RoleSchema);
