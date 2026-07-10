"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_stream = require("stream");
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  app.post("/api/download", async (req, res) => {
    const { url } = req.body;
    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid TikTok video URL."
      });
    }
    const trimmedUrl = url.trim();
    const isTikTok = /tiktok\.com/i.test(trimmedUrl);
    if (!isTikTok) {
      return res.status(400).json({
        success: false,
        message: "Invalid URL. Please enter a valid TikTok video link."
      });
    }
    try {
      const tikWmApiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(trimmedUrl)}&hd=1`;
      const response = await fetch(tikWmApiUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch from TikTok API: ${response.statusText}`);
      }
      const result = await response.json();
      if (result && result.code === 0 && result.data) {
        return res.json({
          success: true,
          data: result.data
        });
      } else {
        return res.json({
          success: false,
          message: result.msg || "Could not extract video. Ensure the video is public and accessible."
        });
      }
    } catch (error) {
      console.error("Downloader API Error:", error);
      return res.status(500).json({
        success: false,
        message: "An error occurred while fetching video. Please try again later."
      });
    }
  });
  app.get("/api/proxy-video", async (req, res) => {
    const videoUrl = req.query.url;
    if (!videoUrl) {
      return res.status(400).send("Missing url parameter");
    }
    try {
      const response = await fetch(videoUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }
      });
      if (!response.ok) {
        return res.status(response.status).send("Failed to stream video");
      }
      res.setHeader("Content-Type", response.headers.get("content-type") || "video/mp4");
      const contentLength = response.headers.get("content-length");
      if (contentLength) {
        res.setHeader("Content-Length", contentLength);
      }
      res.setHeader("Content-Disposition", `attachment; filename="tiktok_video_${Date.now()}.mp4"`);
      if (response.body) {
        import_stream.Readable.fromWeb(response.body).pipe(res);
      } else {
        res.status(500).send("No video body received");
      }
    } catch (err) {
      console.error("Proxy video stream error:", err);
      res.status(500).send("Error streaming video content");
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TikTok Downloader Server listening on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
