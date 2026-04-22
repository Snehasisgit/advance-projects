import { Schema, model, Document } from "mongoose";

export interface IChatMessage {
  senderId: string;
  senderName: string;
  senderType: "COACH" | "ATHLETE";
  message: string;
  timestamp: Date;
  read: boolean;
}

export interface IChat extends Document {
  coachId: string;
  coachName: string;
  coachUsername: string;
  athleteId: string;
  athleteName: string;
  athleteUsername: string;
  lastMessage: string;
  lastMessageTime: Date;
  messageCount: number;
  messages: IChatMessage[];
}

const ChatMessageSchema = new Schema<IChatMessage>({
  senderId: String,
  senderName: String,
  senderType: { type: String, enum: ["COACH", "ATHLETE"] },
  message: String,
  timestamp: { type: Date, default: Date.now },
  read: { type: Boolean, default: false },
});

const ChatSchema = new Schema<IChat>(
  {
    coachId: { type: String, required: true },
    coachName: { type: String, required: true },
    coachUsername: { type: String, required: true },
    athleteId: { type: String, required: true },
    athleteName: { type: String, required: true },
    athleteUsername: { type: String, required: true },
    lastMessage: { type: String, default: "" },
    lastMessageTime: { type: Date, default: Date.now },
    messageCount: { type: Number, default: 0 },
    messages: [ChatMessageSchema],
  },
  { timestamps: true }
);

export const Chat = model<IChat>("Chat", ChatSchema);
