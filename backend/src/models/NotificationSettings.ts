import { Schema, model, Document } from "mongoose";

export interface INotificationSettings extends Document {
  userType: "coach" | "athlete";
  settings: Record<string, boolean>;
}

const NotificationSettingsSchema = new Schema<INotificationSettings>({
  userType: { type: String, enum: ["coach", "athlete"], required: true, unique: true },
  settings: { type: Schema.Types.Mixed, default: {} },
});

export const NotificationSettings = model<INotificationSettings>("NotificationSettings", NotificationSettingsSchema);
