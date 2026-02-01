import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import User from "./models/User.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3500;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());

app.use(cookieParser());


try {
  await mongoose.connect(process.env.ATLAS_URI);
  console.log("MongoDB connected");
} catch (err) {
  console.error("MongoDB connection error:", err);
  process.exit(1);
}


app.post("/register", async (req, res) => {
  try {
    const { user, pwd, dob } = req.body;

    if (!user || !pwd || !dob) {
      return res.status(400).json({ message: "All fields required" });
    }

    // check duplicate
    const duplicate = await User.findOne({ username: user }).exec();
    if (duplicate) return res.sendStatus(409);

    // hash password
    const hashedPwd = await bcrypt.hash(pwd, 10);

    // create user
    const newUser = await User.create({
      username: user,
      password: hashedPwd,
      dob: new Date(dob)
    });

    res.status(201).json({
      message: "User created",
      userId: newUser._id
    });

  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

// Login route
app.post("/login", async (req, res) => {
    try {
        const { user, pwd } = req.body;

        if (!user || !pwd) {
            return res.status(400).json({ message: "Username and password required" });
        }

        const foundUser = await User.findOne({ username: user });
        if (!foundUser) return res.sendStatus(401);

        const match = await bcrypt.compare(pwd, foundUser.password);
        if (!match) return res.sendStatus(401);

        // create JWT
        const accessToken = jwt.sign(
            { username: foundUser.username, id: foundUser._id },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: "15m" }
        );

        // send cookie
        res.cookie("jwt", accessToken, {
            httpOnly: true,
            secure: false, // true in production (HTTPS)
            sameSite: "Lax",
            maxAge: 15 * 60 * 1000
        });

        res.json({ success: "Logged in" });

    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
});


/* ---------------- START SERVER ---------------- */
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
