const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const BACKEND_URL = process.env.BACKEND_URL || "http://backend-service:5000";

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

// The browser only talks to Express; Express forwards to the Flask API.
app.post("/api/calculate", async (req, res) => {
  try {
    const response = await fetch(`${BACKEND_URL}/calculate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expression: req.body.expression }),
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error("Backend unreachable:", err.message);
    res.status(502).json({ error: "Calculator service is unavailable." });
  }
});

app.get("/healthz", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`Frontend listening on port ${PORT}`));
