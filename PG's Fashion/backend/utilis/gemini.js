const { GoogleGenAI } = require("@google/genai");

let client;
let clientApiKey;

async function generateGeminiContent(input) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not defined in environment variables.");
    }

    if (!client || clientApiKey !== apiKey) {
        client = new GoogleGenAI({ apiKey });
        clientApiKey = apiKey;
    }

    const interaction = await client.interactions.create({
        model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
        input,
        store: false,
    });
    const text = interaction.output_text;

    if (typeof text !== "string" || !text.trim()) {
        throw new Error("Gemini returned an empty response.");
    }

    return text.trim();
}

module.exports = generateGeminiContent;
