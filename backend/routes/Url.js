import express from "express";
import { nanoid } from "nanoid";
import Url from "../models/url.js";

const router = express.Router();

const normalizeUrl = (value) => {
  const trimmed = (value || "").trim();
  return /^(https?:\/\/)/i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

// POST /shorten - Create short URL
router.post("/shorten", async (req, res) => {
  try {
    const originalUrl = normalizeUrl(req.body.originalUrl);
    if (!originalUrl) {
      return res.status(400).json({ error: "Original URL is required" });
    }

    try {
      new URL(originalUrl);
    } catch {
      return res.status(400).json({ error: "Invalid URL" });
    }

    let shortId;
    let exists = true;
    while (exists) {
      shortId = nanoid(8);
      exists = await Url.findOne({ shortId });
    }

    const newUrl = await Url.create({ originalUrl, shortId });
    const shortUrl = `${process.env.BASE_URL || "http://localhost:5000"}/${shortId}`;

    res.json({ shortUrl });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /:shortId - Redirect to original URL
router.get("/:shortId", async (req, res) => {
  try {
    const { shortId } = req.params;
    const url = await Url.findOne({ shortId });

    if (!url) {
      return res.status(404).json({ error: "URL not found" });
    }

    url.clicks += 1;
    await url.save();

    res.redirect(url.originalUrl);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;