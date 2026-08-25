# Cite
Live app: https://cite-rag-app.netlify.app
Backend API: https://cite-app.onrender.com
Source code: https://github.com/Kritikaajoshi/Cite-App

A document question-answering app. Upload a document, ask a question, get an answer grounded in that document, with the source passages shown alongside it, not just an AI guessing from general knowledge.

## Description

This is a retrieval-augmented generation (RAG) application. When you upload a document, it gets split into chunks and each chunk is converted into a vector embedding using Gemini's embedding model. When you ask a question, the question itself is embedded, compared against every stored chunk using cosine similarity, and the most relevant chunks are retrieved. Those chunks are then given to a chat model along with the question, with instructions to answer only using that retrieved text and to cite which source it used.

## Why this project is built the way it is

Most RAG tutorials import a framework (LangChain, LlamaIndex) that hides the actual mechanism behind a few function calls. This project deliberately does not use one. The chunking, the embedding calls, and the similarity search are all written directly, so the whole pipeline is visible and explainable, not a black box.

It also does not use a dedicated vector database (Pinecone, Chroma, etc). Instead, embeddings are stored as plain number arrays in MongoDB, and the similarity search runs in application code. This is a real, working approach at the scale of a personal project (hundreds to low thousands of chunks). It does not scale to millions of vectors, a real vector database uses an approximate-nearest-neighbor index for that, see "What to extend" below.

## Tech stack

- Frontend: React, Vite
- Backend: Node.js, Express
- Database: MongoDB (Mongoose)
- AI: Gemini API, `gemini-embedding-001` for embeddings, `gemini-2.5-flash` for answers
- Testing: Jest, Supertest, mongodb-memory-server
- Evaluation: a custom keyword-matching eval harness (see `backend/eval/`)

## Architecture

```
cite-app/
├── backend/
│   ├── src/
│   │   ├── config/db.js              MongoDB connection
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Document.js           metadata for an uploaded document
│   │   │   ├── Chunk.js              one piece of a document, plus its embedding vector
│   │   │   └── QueryLog.js           every question, answer, and sources used
│   │   ├── services/
│   │   │   ├── openaiService.js      embeddings + grounded chat completion calls
│   │   │   ├── chunkingService.js    splits text into overlapping chunks
│   │   │   └── vectorSearchService.js cosine similarity search, the retrieval step
│   │   ├── controllers/
│   │   │   ├── documentController.js  ingestion: chunk, embed, store
│   │   │   └── queryController.js     retrieval + generation + logging
│   │   ├── routes/, middleware/       auth, validation, rate limiting, error handling
│   │   └── app.js, server.js
│   ├── eval/
│   │   ├── eval-set.json             question/answer pairs to test against
│   │   ├── run-eval.js               runs the eval set against your live API
│   │   └── README.md                 how to build a real eval set
│   └── tests/
│
├── frontend/
│   └── src/
│       ├── components/                UploadForm, DocumentList, AskPanel, History
│       ├── pages/                     Dashboard, Login, Register
│       ├── context/AuthContext.jsx
│       └── services/api.js
│
└── README.md
```

## How a question actually gets answered

1. Your question is sent to `POST /api/query`.
2. The question is embedded (turned into a vector) using Gemini.
3. Every chunk you've uploaded (optionally scoped to one document) is scored against that vector using cosine similarity.
4. The top few highest-scoring chunks are selected.
5. Those chunks, plus your question, are sent to the chat model with instructions to answer only from the given text and cite sources by number.
6. The answer and the exact sources used are saved to your history and returned to you.

## Running locally

Requirements: Node 18+, a MongoDB connection (Atlas works fine, can reuse an existing cluster with a new database name), and a free Gemini API key from aistudio.google.com/apikey (no credit card required).

```bash
# Backend
cd backend
cp .env.example .env
npm install
npm run dev

# Frontend, separate terminal
cd frontend
npm install
npm run dev
```

## Running tests

```bash
cd backend
npm test
```

The chunking and cosine-similarity tests run without any external dependencies. The auth and document-flow tests need a MongoDB instance, they use `mongodb-memory-server` to spin one up automatically, and mock the Gemini service so no real API key or network call is needed.

## Running an evaluation

```bash
cd backend
EVAL_EMAIL=you@example.com EVAL_PASSWORD=yourpassword npm run eval
```

This requires the backend to already be running, and an account with at least one document uploaded. See `backend/eval/README.md` for how to build a real eval set from your own document.

## What to extend if you want to go further

- Swap the in-code cosine similarity search for a real vector database (Pinecone, Chroma, or MongoDB Atlas Vector Search) once the number of chunks gets large. The `vectorSearchService.js` file is where that swap would happen, everything else stays the same.
- Add PDF upload support (currently only plain text paste or `.txt` files are supported).
- Add streaming responses so the answer appears token by token instead of all at once.
- Build an LLM-as-judge evaluation instead of keyword matching, use a second model call to grade each answer against a rubric.
- Add conversation memory, so follow-up questions can reference the previous answer.

## Known limitations

- The in-code cosine similarity search compares every stored chunk on every question, this works fine at personal-project scale but would need a real vector database (Pinecone, Chroma, or MongoDB Atlas Vector Search) to stay fast past a few thousand chunks.
- Only plain text paste and .txt file uploads are supported, no PDF, Word, or other formats yet.
- The free hosting tiers (Render, Gemini API) have rate and usage limits that would need upgrading for real production traffic.
- There is no conversation memory, each question is answered independently, follow-up questions cannot reference a previous answer.
