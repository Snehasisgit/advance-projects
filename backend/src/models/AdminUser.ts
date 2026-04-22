import { Schema, model, Document } from "mongoose";

export interface IAdminUser extends Document {
  phoneNumber: string;
  passwordHash: string;
  name: string;
  role: string;
}

const AdminUserSchema = new Schema<IAdminUser>({
  phoneNumber: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, default: "admin" },
});

export const AdminUser = model<IAdminUser>("AdminUser", AdminUserSchema);
