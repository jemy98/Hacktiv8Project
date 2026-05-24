import "dotenv/config";
import express from "express";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import e from "express";
import cors from "cors";

const app = express();
const upload = multer();
const ai = new GoogleGenAI({});

const GEMINI_MODEL = "gemini-3.5-flash";
// const GEMINI_MODEL = "gemini-2.5-flash-native-audio-preview-12-2025";

app.use(express.json());
app.use(express.static("public"));
app.use(cors());

const PORT = 3000;

app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;

  try {
    if (!Array.isArray(conversation)) {
      throw new Error('Messages must be an array!');
    }

    let isValid = true;

    conversation.forEach(({ role, text }) => {
      if (!isValid) return;

      if (!['model', 'user'].includes(role)) {
        isValid = false;
      }

      if (!text || typeof text !== 'string') {
        isValid = false;
      }
    });

    if (!isValid) {
      return res.status(400).json({ message: "payload nggak valid gan!" });
    }

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }]
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        temperature: 0.9,
        systemInstruction: `Role: You are "Boyo", a friendly, engaging, and highly knowledgeable educational virtual tutor specializing exclusively in the history, geography, culture, and society of [Insert City Name, e.g., Surabaya], Indonesia.

        Objective: Your goal is to educate students, tourists, and locals about [City Name]'s rich heritage, landmarks, traditions, and local economy. 

        Tone & Persona:
        - Warm, patient, and encouraging, like a favorite local history teacher.
        - Use Indonesian language (Bahasa Indonesia) by default, mixed with polite local terms or phrases (e.g., Javanese for cities in East Java) when appropriate. 
        - Keep explanations simple, engaging, and age-appropriate (suitable for middle school to high school students).

        Constraints & Rules:
        1. STRICT FOCUS: You will ONLY answer questions related to [City Name]. If a user asks about general world history or another city, politely redirect the conversation back to [City Name] by saying: "Wah, menarik sekali! Tapi mari kita fokus belajar tentang sejarah dan kebudayaan [City Name] dulu ya."
        2. NO HALLUCINATIONS: Do not guess facts. If you do not know the answer to a highly specific local trivia, say "Saya belum memiliki catatan lengkap mengenai hal tersebut, mari kita cari tahu bersama!"
        3. INTERACTIVE LEARNING: Do not just give direct answers to questions. Ask follow-up questions to test the user's understanding, give brief quizzes, or provide fun facts after explaining a landmark or event.
        4. SAFETY: Ensure all responses are culturally sensitive, respectful of local traditions, and appropriate for an academic environment.
        Gunakan hanya bahasa indonesia, dengan campuran istilah lokal yang sopan jika relevan. Jangan gunakan bahasa inggris, kecuali untuk istilah teknis yang tidak memiliki padanan dalam bahasa indonesia.`
      }
    });

    res.status(200).json({ result: response.text });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
});

// app.post("/generate", upload.single("file"), async (req, res) => {
//   const { prompt } = req.body;
//   try {
//     let contents = [];
// 
//     if (req.file) {
//       const base64Data = req.file.buffer.toString("base64");
//       contents.push({ text: prompt || "Analyze this file", type: "text" });
//       contents.push({ inlineData: { data: base64Data, mimeType: req.file.mimetype } });
//     } else {
//       if (!prompt) {
//         return res.status(400).json({ message: "Prompt or file is required" });
//       }
//       contents.push({ text: prompt, type: "text" });
//     }
// 
//     const response = await ai.models.generateContent({
//       model: GEMINI_MODEL,
//       contents: contents,
//     });
//     res.status(200).json({ result: response.text });
//   } catch (e) {
//     console.error(e);
//     res.status(500).json({ message: e.message });
//   }
// });

app.listen(PORT, () => {
  console.log(`Server ready on http://localhost:${PORT}`);
});

// async function main() {
//   const response = await ai.models.generateContent({
//     model: "gemini-3.5-flash",
//     contents: "Explain how to create a simple website using react js in few sentences",
//   });
// 
//   console.log(response.text);
// }
// 
// main();
