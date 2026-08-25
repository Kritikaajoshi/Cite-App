const Chunk = require('../models/Chunk');
const geminiService = require('./geminiService');

/**
 * Cosine similarity between two equal-length vectors: how close their
 * "direction" is, regardless of magnitude. 1 means identical direction
 * (very similar meaning), 0 means unrelated, -1 means opposite.
 *
 * This is the same math a dedicated vector database does internally.
 * Running it ourselves, in plain JS, over a modest number of chunks
 * (hundreds to low thousands) is fast enough and makes the mechanism
 * visible instead of hidden inside a library. At a much larger scale
 * (hundreds of thousands of chunks) you'd want a real vector database
 * with an approximate-nearest-neighbor index instead, see the README.
 */
function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Embeds the question, then scores every candidate chunk (scoped to the
 * user, and optionally to one document) by cosine similarity, and returns
 * the top K. This is the "retrieval" step of RAG.
 */
async function retrieveRelevantChunks(userId, question, { documentId = null, topK = 4 } = {}) {
  const [questionEmbedding] = await geminiService.embed([question], 'RETRIEVAL_QUERY');

  const filter = { user: userId };
  if (documentId) filter.document = documentId;

  // .select('+embedding') because the schema hides embedding by default
  const candidates = await Chunk.find(filter)
    .select('+embedding')
    .populate('document', 'title')
    .lean();

  const scored = candidates.map((chunk) => ({
    chunk,
    score: cosineSimilarity(questionEmbedding, chunk.embedding),
  }));

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, topK).map(({ chunk, score }) => ({
    chunkId: chunk._id,
    documentTitle: chunk.document?.title || 'Unknown document',
    text: chunk.text,
    score,
  }));
}

module.exports = { cosineSimilarity, retrieveRelevantChunks };
