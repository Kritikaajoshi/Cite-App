const mongoose = require('mongoose');

// A record of every question asked, its answer, and which chunks were used
// to ground that answer. This is what the History panel reads from, and
// it's also exactly what a real evaluation set would be built from later.
const queryLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    document: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', default: null }, // null = searched across all documents
    question: { type: String, required: true },
    answer: { type: String, required: true },
    sources: [
      {
        chunk: { type: mongoose.Schema.Types.ObjectId, ref: 'Chunk' },
        documentTitle: String,
        excerpt: String,
        score: Number,
      },
    ],
  },
  { timestamps: true }
);

queryLogSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('QueryLog', queryLogSchema);
