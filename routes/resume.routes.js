const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse").default;

const chunkText = require("../utils/chunkText");
const { createEmbedding } = require("../services/embedding.service");
const { storeVectors } = require("../services/pinecone.service");

const router = express.Router();

// memory storage (recommended)
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});


/**
 * @swagger
 * /api/resume/upload:
 *   post:
 *     summary: Upload resume and store embeddings in vector DB
 *     tags: [Resume]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               resume:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Resume uploaded successfully
 *       500:
 *         description: Upload failed
 */
router.post("/upload", upload.single("resume"), async (req, res) => {
  try {

    if (!req.file) {
      return res.status(400).json({
        message: "Resume file is required"
      });
    }

    console.log("File received:", req.file.originalname);

    const pdfData = await pdfParse(req.file.buffer);

    const chunks = chunkText(pdfData.text);

    const vectors = [];

    for (let i = 0; i < chunks.length; i++) {

      const embedding = await createEmbedding(chunks[i]);

      vectors.push({
        id: `resume-${i}`,
        values: embedding,
        metadata: {
          text: chunks[i]
        }
      });

    }

    await storeVectors(vectors);

    res.json({
      success: true,
      message: "Resume stored successfully",
      chunksStored: vectors.length
    });

  } catch (error) {
    console.error("Upload error:", error);

    res.status(500).json({
      error: "Resume upload failed"
    });
  }
});

module.exports = router;