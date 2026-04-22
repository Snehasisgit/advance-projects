import { Schema, model, Document } from "mongoose";

export interface IQuery extends Document {
  name: string;
  email: string;
  subject: string;
  message: string;
  sentReply: boolean;
}

const QuerySchema = new Schema<IQuery>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    sentReply: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Query = model<IQuery>("Query", QuerySchema);
