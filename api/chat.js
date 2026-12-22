module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method === "GET") {
    return res.status(200).send(`Ozay API aktif | GEMINI_KEY: ${process.env.GEMINI_KEY ? "VAR" : "YOK"}`);
  }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const { prov, model, payload } = body;
    let url, headers = { "Content-Type": "application/json" };
    if (prov === "groq") {
      if (!process.env.GROQ_KEY) return res.status(500).json({ error: { message: "GROQ_KEY tanımlı değil" } });
      url = "https://api.groq.com/openai/v1/chat/completions";
      headers.Authorization = "Bearer " + process.env.GROQ_KEY;
    } else {
      if (!process.env.GEMINI_KEY) return res.status(500).json({ error: { message: "GEMINI_KEY tanımlı değil" } });
      const m = encodeURIComponent(model || "gemini-3.5-flash-lite");
      url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(process.env.GEMINI_KEY)}`;
    }
    const r = await fetch(url, { method: "POST", headers, body: JSON.stringify(payload) });
    const text = await r.text();
    res.setHeader("Content-Type", "application/json");
    return res.status(r.status).send(text);
  } catch (e) {
    return res.status(500).json({ error: { message: "Sunucu hatası: " + e.message } });
  }
};
