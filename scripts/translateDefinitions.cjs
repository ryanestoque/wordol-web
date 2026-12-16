const fs = require("fs");
const path = require("path");

const DATA_PATH = path.join(__dirname, "../word_definitions.json");
const MOCK = process.argv.includes("--mock");
const API_KEY = process.env.GEMINI_API_KEY;

async function translate(word, enDef) {
  if (MOCK) {
    return {
      en: enDef,
      tl: `[MOCK Filipino] ${enDef}`,
      es: `[MOCK Spanish] ${enDef}`,
      ja: `[MOCK Japanese] ${enDef}`,
      zh: `[MOCK Chinese] ${enDef}`,
    };
  }

  if (!API_KEY) throw new Error("GEMINI_API_KEY not set in environment");

  const prompt = `Translate the following English definition of the Cebuano word "${word}" into Filipino, Spanish, Japanese, and Chinese.
English definition: "${enDef}"
Return ONLY a JSON object with keys: "tl", "es", "ja", "zh" and string values.`;

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  
  const data = await res.json();
  if (!data.candidates) throw new Error("Invalid API response: " + JSON.stringify(data));
  
  const text = data.candidates[0].content.parts[0].text.replace(/```json/g, '').replace(/```/g, '').trim();
  const parsed = JSON.parse(text);
  return { en: enDef, ...parsed };
}

async function main() {
  const data = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
  const keys = Object.keys(data);
  const result = {};

  for (const word of keys) {
    const val = data[word];
    // Re-translate if it's a raw string OR if it contains a mock translation
    if (typeof val === "string" || (typeof val === "object" && val.tl && val.tl.startsWith("[MOCK"))) {
      const enDef = typeof val === "string" ? val : val.en;
      console.log(`Translating ${word}...`);
      
      let success = false;
      while (!success) {
        try {
          result[word] = await translate(word, enDef);
          success = true;
        } catch (e) {
          if (e.message.includes('429')) {
            console.log(`Rate limit hit on ${word}. Waiting 60 seconds before retrying...`);
            await new Promise(r => setTimeout(r, 60000));
          } else {
            console.error(`Failed ${word}: ${e.message}`);
            result[word] = typeof val === "string" ? { en: val } : val;
            success = true; // Give up on this word, move to next
          }
        }
      }
    } else {
      result[word] = val; // Already properly nested/translated
    }
    // Rate limit real API (Wait 4 seconds between requests to stay under 15 RPM)
    if (!MOCK) await new Promise(r => setTimeout(r, 4000));
  }

  fs.writeFileSync(DATA_PATH, JSON.stringify(result, null, 2));
  console.log("Done.");
}

main();
