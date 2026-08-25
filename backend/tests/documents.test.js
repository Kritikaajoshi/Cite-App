const request = require('supertest');
require('./setup');

// Mock Gemini so tests never need a real API key or network access.
// Returns fake but consistent embeddings, tests can check retrieval logic
// without depending on real semantic similarity.
jest.mock('../src/services/geminiService', () => ({
  embed: jest.fn(async (texts) => texts.map((_, i) => [1, i * 0.1, 0])),
  answerFromContext: jest.fn(async (question, sources) => `Mock answer using ${sources.length} sources.`),
}));

const app = require('../src/app');

async function registerAndLogin() {
  const creds = { name: 'Grace Hopper', email: 'grace@example.com', password: 'supersecret123' };
  const res = await request(app).post('/api/auth/register').send(creds);
  return res.body.token;
}

describe('Document ingestion and query', () => {
  it('creates a document, chunks it, and embeds it', async () => {
    const token = await registerAndLogin();
    const res = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test doc', text: 'This is a test document with enough characters to pass validation.' });

    expect(res.status).toBe(201);
    expect(res.body.document.status).toBe('ready');
    expect(res.body.document.chunkCount).toBeGreaterThan(0);
  });

  it('answers a question using retrieved chunks', async () => {
    const token = await registerAndLogin();
    await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test doc', text: 'This is a test document with enough characters to pass validation.' });

    const res = await request(app)
      .post('/api/query')
      .set('Authorization', `Bearer ${token}`)
      .send({ question: 'What is this document about?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('Mock answer');
    expect(res.body.sources.length).toBeGreaterThan(0);
  });

  it('returns a graceful message when no documents exist yet', async () => {
    const token = await registerAndLogin();
    const res = await request(app)
      .post('/api/query')
      .set('Authorization', `Bearer ${token}`)
      .send({ question: 'Anything?' });

    expect(res.status).toBe(200);
    expect(res.body.sources).toHaveLength(0);
  });
});
