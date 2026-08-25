const mongoose = require('mongoose');

// One chunk of text from a document, plus its embedding vector. This is the
// unit that gets compared against a question's embedding at query time.
// Storing the raw vector as an array of numbers is what lets us do the
// similarity search ourselves in application code (see vectorSearchService),
// no separate vector database required.
const chunkSchema = new mongoose.Schema(
  {
    document: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    text: { type: String, required: true },
    order: { type: Number, required: true }, // position within the document, for citation display
    embedding: { type: [Number], required: true, select: false }, // hidden by default, it's large and only the search service needs it
  },
  { timestamps: true }
);

chunkSchema.index({ user: 1, document: 1, order: 1 });

module.exports = mongoose.model('Chunk', chunkSchema);
