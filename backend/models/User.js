import { Schema, model } from "mongoose";

const userSchema = Schema.create(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    dob: {
      type: Date,
      required: true
    }
  },
  { timestamps: true }
);

export default model("User", userSchema);
