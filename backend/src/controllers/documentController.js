const asyncHandler = require('express-async-handler');
const Document = require('../models/Document');
const Chunk = require('../models/Chunk');
const ApiError = require('../utils/ApiError');
const { chunkText } = require('../services/chunkingService');
const geminiService = require('../services/geminiService');

// POST /api/documents  { title, text }
// Ingests a document: splits it into chunks, embeds every chunk, stores
// them. This is the "ingestion" half of RAG, everything that happens
// before anyone asks a question.
const createDocument = asyncHandler(async (req, res) => {
  const { title, text } = req.body;

  const document = await Document.create({
    user: req.user._id,
    title,
    charCount: text.length,
    status: 'processing',
  });

  try {
    const chunkSize = Number(process.env.CHUNK_SIZE_CHARS) || 1000;
    const overlap = Number(process.env.CHUNK_OVERLAP_CHARS) || 150;
    const pieces = chunkText(text, chunkSize, overlap);

    // Embed all chunks in one batched API call rather than one call per chunk.
    // RETRIEVAL_DOCUMENT tells Gemini these are chunks that will be searched.
    const embeddings = await geminiService.embed(pieces, 'RETRIEVAL_DOCUMENT');

    const chunkDocs = pieces.map((piece, i) => ({
      document: document._id,
      user: req.user._id,
      text: piece,
      order: i,
      embedding: embeddings[i],
    }));

    await Chunk.insertMany(chunkDocs);

    document.status = 'ready';
    document.chunkCount = pieces.length;
    await document.save();
  } catch (err) {
    document.status = 'failed';
    document.error = err.message;
    await document.save();
    throw err;
  }

  res.status(201).json({ document });
});

// GET /api/documents
const listDocuments = asyncHandler(async (req, res) => {
  const documents = await Document.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ documents });
});

// DELETE /api/documents/:id
const deleteDocument = asyncHandler(async (req, res) => {
  const document = await Document.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!document) {
    throw new ApiError(404, 'Document not found');
  }
  await Chunk.deleteMany({ document: document._id });
  res.json({ message: 'Deleted', id: req.params.id });
});

module.exports = { createDocument, listDocuments, deleteDocument };
