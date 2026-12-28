const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

async function askGemini(prompt) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": GEMINI_API_KEY
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 }
    })
  });

  const data = await response.json();
  if (!response.ok) {
    const message = data?.error?.message || "Gemini API request failed.";
    throw new Error(message);
  }

  return data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";
}

function extractJson(text) {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("AI returned an invalid response.");
  return JSON.parse(cleaned.slice(start, end + 1));
}

app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "Abhyasora backend" });
});

app.post("/api/questions", async (req, res) => {
  try {
    const { resumeText = "", role = "Software Developer", experience = "Fresher", interviewType = "Mixed" } = req.body || {};
    const prompt = `You are an interview coach. Create exactly 6 concise interview questions for a ${experience} candidate applying for ${role}. Interview type: ${interviewType}. Personalize questions using this resume text where relevant: ${String(resumeText).slice(0, 12000)}. Return only valid JSON: {"questions":["..."]}.`;
    const result = extractJson(await askGemini(prompt));
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/followup", async (req, res) => {
  try {
    const { question = "", answer = "", role = "Software Developer" } = req.body || {};
    const prompt = `You are a supportive interviewer for a ${role} candidate. Original question: ${question}. Candidate answer: ${answer}. Ask one relevant, concise follow-up question. Return only JSON: {"followup":"..."}.`;
    const result = extractJson(await askGemini(prompt));
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/evaluate", async (req, res) => {
  try {
    const { role = "Software Developer", resumeText = "", answers = [] } = req.body || {};
    const prompt = `Evaluate this mock interview for a ${role} candidate. Resume: ${String(resumeText).slice(0, 8000)}. Answers: ${JSON.stringify(answers).slice(0, 12000)}. Give constructive feedback. Return only valid JSON with keys overallScore (0-100), communicationScore (0-100), technicalScore (0-100), strengths (array), improvements (array), summary (string).`;
    const result = extractJson(await askGemini(prompt));
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Abhyasora backend listening on port ${PORT}`);
});
