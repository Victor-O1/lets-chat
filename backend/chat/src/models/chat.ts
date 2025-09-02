import mongoose, { Document, Schema } from "mongoose";

export interface IChat extends Document {
  users: string[];
  latest_message: { text: string; sender: string };
  createdAt: Date;
  updatedAt: Date;
}

const schema: Schema<IChat> = new Schema(
  {
    users: [{ type: String, required: true }],
    latest_message: { text: String, sender: String },
  },
  { timestamps: true }
);

export const Chat = mongoose.model<IChat>("Chat", schema);
