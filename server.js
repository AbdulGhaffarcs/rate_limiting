const express = require("express");
const rateLimit = require("express-rate-limit");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;

    const log = {
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.originalUrl || req.url,
      status: res.statusCode,
      duration: Math.round(durationMs * 100) / 100, // ms
      ip: req.ip || req.socket.remoteAddress
    };

    console.log(JSON.stringify(log));
  });

  next();
});

const limiter = rateLimit({
  windowMs: 60 * 1000,        // 1 minute
  max: 10,                    // limit each IP to 10 requests per window
  standardHeaders: true,      // Return rate limit info in headers
  legacyHeaders: false,
  message: {
    error: "Too many requests, please try again later."
  },
  statusCode: 429,
  keyGenerator: (req) => req.ip
});


app.get("/api/data", limiter, (req, res) => {
  res.json({
    message: "This endpoint is rate limited to 10 requests per minute per IP",
    data: { id: 1, value: "sample" }
  });
});


app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Rate Limit + Logging service running on http://localhost:${PORT}`);
});