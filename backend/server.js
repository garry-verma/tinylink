import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import linkRoutes from "./routes/linkRoutes.js";
import Link from "./models/Link.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connect
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Health check
app.get("/healthz", (req, res) => {
  res.status(200).json({ ok: true, version: "1.0" });
});

// API routes
app.use("/api/links", linkRoutes);

// Redirect Handler (MUST be after API routes)
app.get("/:code", async (req, res) => {
  try {
    const { code } = req.params;

    // Validate short code format: [A-Za-z0-9]{6,8}
    if (!/^[A-Za-z0-9]{6,8}$/.test(code)) {
      return res.status(404).send("Page Not Found");
    }

    // Atomically find + update
    const link = await Link.findOneAndUpdate(
      { code },
      {
        $inc: { clicks: 1 },
        $set: { lastClicked: new Date() },
      },
      { new: true }
    );

    // If no link found → 404
    if (!link) {
      return res.status(404).send("Page Not Found");
    }

    // Redirect with 302
    return res.redirect(302, link.target);

  } catch (err) {
    console.error("Redirect error:", err);
    return res.status(500).send("Server error");
  }
});


app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
