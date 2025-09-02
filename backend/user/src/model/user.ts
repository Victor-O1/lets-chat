import mongoose, { Schema, Document } from "mongoose";

export interface Iuser extends Document {
  name: string;
  email: string;
  password: string;
  pic: string;
}

const schema = new Schema<Iuser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    pic: {
      type: String,
      default:
        "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg",
    },
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.model<Iuser>("User", schema);
