
const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const { generateAIResponse } = require("../Services/aiService");

// NEXCART AI Smart Product Discovery
router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message."
      });
    }

    // Fetch available products from MongoDB
    const products = await Product.find({ stock: { $gt: 0 } })
      .select("name brand categoryName price originalPrice description rating stock specs tags")
      .lean();

    const productContext = products.map((product) => ({
      name: product.name,
      brand: product.brand,
      category: product.categoryName,
      price: product.price,
      originalPrice: product.originalPrice,
      description: product.description,
      rating: product.rating,
      stock: product.stock,
      specifications: product.specs,
      tags: product.tags
    }));

    const prompt = `
Customer request:
${message.trim()}

Available MongoDB products:
${JSON.stringify(productContext, null, 2)}

Your tasks:
1. Understand the customer's natural language request.
2. Identify matching products based on keywords, category, features and budget.
3. Recommend the most relevant available products.
4. Compare products when requested.
5. Explain why each recommended product matches the request.
6. Suggest alternatives when suitable.

Important rules:
- Recommend only products from the provided database.
- Respect the customer's budget.
- Use actual product prices, ratings and specifications.
- Never invent product details or availability.
- If no matching product exists, clearly inform the customer.
- Give clear and friendly answers.
- Use Indian Rupees (₹).
`;

    const reply = await generateAIResponse(prompt);

    res.status(200).json({
      success: true,
      reply
    });

  } catch (error) {
    console.error("AI Chat Error:", error.message);

    res.status(500).json({
      success: false,
      message: "NEXCART AI is temporarily unavailable. Please try again."
    });
  }
});

module.exports = router;
