const generateGeminiContent = require("../utilis/gemini");
const Product = require("../model/productmodel");
const A = require("../Middelwares/resolveandcatch");
const mongoose = require("mongoose");

exports.getOutfitSuggestions = A(async (req, res, next) => {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const currentProduct = await Product.findOne({ _id: productId, isDraft: { $ne: true } });
    if (!currentProduct) {
        return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (!process.env.GEMINI_API_KEY ||
        process.env.GEMINI_API_KEY === "ENTER_YOUR_GEMINI_API_KEY_HERE") {
        return res.status(503).json({
            success: false,
            message: "AI stylist is not configured"
        });
    }

    // Fetch potential matching items (different categories, same gender)
    // We'll grab a sample to let Gemini choose the best ones
    const candidates = await Product.find({
        _id: { $ne: productId },
        isDraft: { $ne: true },
        gender: currentProduct.gender,
        category: { $ne: currentProduct.category }
    }).limit(15);

    if (candidates.length === 0) {
        return res.status(200).json({ success: true, outfit: [] });
    }

    const candidateList = candidates.map(p => ({
        id: p._id,
        title: p.title,
        category: p.category,
        brand: p.brand
    }));

    const prompt = `
    You are a professional fashion stylist. 
    Current Item: ${currentProduct.brand} ${currentProduct.title} (${currentProduct.category})
    
    Choose exactly 2 items from the following list that would best complete an outfit with the current item.
    Only return a valid JSON array of the "id" strings.
    Example: ["id1", "id2"]
    
    Candidates:
    ${JSON.stringify(candidateList)}
    `;

    try {
        const text = await generateGeminiContent(prompt);

        // Accept a plain JSON array or a model response wrapped in a code fence.
        let suggestedIds = [];
        try {
            const jsonMatch = text.match(/\[[\s\S]*\]/);
            suggestedIds = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
        } catch (parseError) {
            suggestedIds = [];
        }

        const candidateIds = new Set(candidates.map(p => p._id.toString()));
        const selectedIds = [...new Set(
            (Array.isArray(suggestedIds) ? suggestedIds : [])
                .filter(id => typeof id === "string" && candidateIds.has(id))
        )].slice(0, 2);

        if (selectedIds.length === 0) {
            return res.status(200).json({ success: true, outfit: [] });
        }

        const outfitProducts = await Product.find({
            _id: { $in: selectedIds },
            isDraft: { $ne: true },
        });
        const outfitById = new Map(outfitProducts.map(p => [p._id.toString(), p]));
        const orderedOutfit = selectedIds
            .map(id => outfitById.get(id))
            .filter(Boolean);

        res.status(200).json({
            success: true,
            outfit: orderedOutfit
        });
    } catch (error) {
        console.error("Style Bundler Error:", error);
        res.status(500).json({ success: false, message: "Stylist is busy right now" });
    }
});
