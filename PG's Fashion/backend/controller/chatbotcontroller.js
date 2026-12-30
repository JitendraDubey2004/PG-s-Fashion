const Product = require("../model/productmodel");
const A = require("../Middelwares/resolveandcatch");
const generateGeminiContent = require("../utilis/gemini");

exports.getChatResponse = A(async (req, res, next) => {
  const { message, history } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({
      success: false,
      message: "A message is required.",
    });
  }

  const safeHistory = Array.isArray(history) ? history : [];

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      success: false,
      message: "GEMINI_API_KEY is not defined in environment variables.",
    });
  }

  // Fetch some products to provide context
  const products = await Product.find({ isDraft: { $ne: true } }).limit(20);
  const productContext = products.map(p => ({
    id: p._id,
    brand: p.brand,
    title: p.title,
    price: p.sellingPrice,
    category: p.category,
    gender: p.gender
  }));

  const systemInstruction = `
    You are a helpful fashion assistant for "PG's Fashion", an online clothing store.
    Your goal is to help users find the best suitable available choices and recommend products.
    
    Here is a list of some available products in our store:
    ${JSON.stringify(productContext)}

    Guidelines:
    1. Be polite and professional.
    2. If a user asks for recommendations, refer to the product list provided.
    3. If a product they want isn't in the list, suggest the closest alternative or ask for more details.
    4. Provide direct links to products if possible (the link format is /products/ID).
    5. Keep responses concise and helpful.
  `;

  const conversationHistory = safeHistory
    .filter((entry) => entry && typeof entry === "object")
    .map((entry) => {
      const role = entry.role === "user" ? "User" : "Assistant";
      const content = typeof entry.parts === "string" ? entry.parts : JSON.stringify(entry.parts || "");
      return `${role}: ${content}`;
    })
    .join("\n");
  const input = [
    systemInstruction,
    conversationHistory && `Conversation history:\n${conversationHistory}`,
    `User: ${message}`,
  ].filter(Boolean).join("\n\n");
  const text = await generateGeminiContent(input);

  res.status(200).json({
    success: true,
    message: text,
  });
});
