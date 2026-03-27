const express = require("express");
const { Ollama } = require("ollama");

const { createEmbedding } = require("../services/embedding.service");
const { searchVectors } = require("../services/pinecone.service");

const router = express.Router();

const ollama = new Ollama({
  host: "https://ollama.com",
  headers: {
    Authorization: `Bearer ${process.env.OLLAMA_API_KEY}`,
  },
});


/**
 * @swagger
 * /api/chat:
 *   post:
 *     summary: Ask questions about the uploaded resume
 *     tags: [Chat]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 example: What skills does Parvez have?
 *     responses:
 *       200:
 *         description: AI response
 */
router.post("/", async (req, res) => {
  try {
    const { message } = req.body;

    const queryEmbedding = await createEmbedding(message);

    const matches = await searchVectors(queryEmbedding);

    const context = matches
      .map((m) => m.metadata.text)
      .join("\n");

    const response = await ollama.chat({
      model: "gpt-oss:120b",
      messages: [
        {
          role: "system",
          content:
            "You are an AI assistant that answers questions about the user's resume.",
        },
        {
          role: "user",
          content: `Context:\n${context}\n\nQuestion:${message}`,
        },
      ],
    });

    res.json({
      reply: response.message.content,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Chat failed",
    });
  }
});

module.exports = router;