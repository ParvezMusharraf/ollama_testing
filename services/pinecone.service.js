const { Pinecone } = require("@pinecone-database/pinecone");

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

const index = pc.index(process.env.PINECONE_INDEX);

async function storeVectors(vectors) {
  await index.upsert(vectors);
}

async function searchVectors(vector) {
  const result = await index.query({
    vector,
    topK: 3,
    includeMetadata: true,
  });

  return result.matches;
}

module.exports = { storeVectors, searchVectors };