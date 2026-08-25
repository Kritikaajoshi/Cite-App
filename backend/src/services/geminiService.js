const axios = require('axios');
const ApiError = require('../utils/ApiError');

const client = axios.create({
  baseURL: 'https://generativelanguage.googleapis.com/v1beta',
  timeout: 30000,
});

function apiKeyParam() {
  return { key: process.env.GEMINI_API_KEY };
}

/**
 * Turns an array of text strings into an array of embedding vectors, using
 * Gemini's batchEmbedContents endpoint (one HTTP call for the whole batch,
 * not one call per chunk).
 *
 * taskType tells the model whether this text is something to be SEARCHED
 * (a document chunk going into storage) or something DOING the searching
 * (a user's question). Gemini's embedding model produces slightly different
 * vectors depending on which role the text is playing, this measurably
 * improves retrieval quality over embedding both the same way.
 */
async function embed(texts, taskType = 'RETRIEVAL_DOCUMENT') {
  const model = process.env.EMBEDDING_MODEL || 'gemini-embedding-001';
  try {
    const { data } = await client.post(
      `/models/${model}:batchEmbedContents`,
      {
        requests: texts.map((text) => ({
          model: `models/${model}`,
          content: { parts: [{ text }] },
          taskType,
        })),
      },
      { params: apiKeyParam() }
    );
    return data.embeddings.map((e) => e.values);
  } catch (err) {
    const message = err.response?.data?.error?.message || err.message;
    throw new ApiError(502, `Gemini embedding request failed: ${message}`);
  }
}

/**
 * Sends the retrieved context plus the user's question to the Gemini chat
 * model and asks it to answer ONLY using that context.
 */
async function answerFromContext(question, contextChunks) {
  const context = contextChunks
    .map((c, i) => `[${i + 1}] (from "${c.documentTitle}")\n${c.text}`)
    .join('\n\n');

  const systemPrompt = [
    'You answer questions using ONLY the numbered source excerpts provided below.',
    'If the excerpts do not contain enough information to answer, say so plainly, do not guess or use outside knowledge.',
    'When you use information from a source, cite it inline with its number in square brackets, e.g. [1].',
    '',
    'Sources:',
    context,
  ].join('\n');

  const model = process.env.CHAT_MODEL || 'gemini-2.5-flash';

  try {
    const { data } = await client.post(
      `/models/${model}:generateContent`,
      {
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: question }] }],
        generationConfig: { temperature: 0.2 }, // low temperature: consistent, grounded answers, not creative ones
      },
      { params: apiKeyParam() }
    );
    return data.candidates[0].content.parts[0].text;
  } catch (err) {
    const message = err.response?.data?.error?.message || err.message;
    throw new ApiError(502, `Gemini chat request failed: ${message}`);
  }
}

module.exports = { embed, answerFromContext };
