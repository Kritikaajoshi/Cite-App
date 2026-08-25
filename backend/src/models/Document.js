const mongoose = require('mongoose');

// A Document is the source file the user uploaded (or pasted). Its actual
// text lives split up in Chunk documents, this record is just the container
// and metadata (title, status, how many chunks it produced).
const documentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    charCount: { type: Number, required: true },
    chunkCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['processing', 'ready', 'failed'],
      default: 'processing',
    },
    error: { type: String, default: null },
  },
  { timestamps: true }
);

documentSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Document', documentSchema);
