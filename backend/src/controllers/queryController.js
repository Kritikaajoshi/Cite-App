const asyncHandler = require('express-async-handler');
const QueryLog = require('../models/QueryLog');
const { retrieveRelevantChunks } = require('../services/vectorSearchService');
const geminiService = require('../services/geminiService');

// POST /api/query  { question, documentId? }
// The full RAG query flow: retrieve the most relevant chunks for this
// question, then ask the model to answer using only those chunks, then
// log the interaction (question, answer, and exactly which sources were
// used) so it shows up in history and can be used for evaluation later.
const askQuestion = asyncHandler(async (req, res) => {
  const { question, documentId } = req.body;
  const topK = Number(process.env.RETRIEVAL_TOP_K) || 4;

  const sources = await retrieveRelevantChunks(req.user._id, question, {
    documentId: documentId || null,
    topK,
  });

  if (sources.length === 0) {
    return res.json({
      answer: "I don't have any documents to search yet. Upload one first.",
      sources: [],
    });
  }

  const answer = await geminiService.answerFromContext(question, sources);

  const logEntry = await QueryLog.create({
    user: req.user._id,
    document: documentId || null,
    question,
    answer,
    sources: sources.map((s) => ({
      chunk: s.chunkId,
      documentTitle: s.documentTitle,
      excerpt: s.text.slice(0, 200),
      score: s.score,
    })),
  });

  res.json({ answer, sources: logEntry.sources });
});

// GET /api/query/history
const getHistory = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const items = await QueryLog.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(limit);
  res.json({ items });
});

module.exports = { askQuestion, getHistory };
