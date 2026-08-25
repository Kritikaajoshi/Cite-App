const { chunkText } = require('../src/services/chunkingService');

describe('chunkText', () => {
  it('returns the whole text as one chunk if under the size limit', () => {
    const text = 'A short document.';
    expect(chunkText(text, 1000, 150)).toEqual([text]);
  });

  it('splits long text into multiple chunks', () => {
    const text = 'Sentence one. '.repeat(200); // well over 1000 chars
    const chunks = chunkText(text, 1000, 150);
    expect(chunks.length).toBeGreaterThan(1);
  });

  it('every chunk is non-empty', () => {
    const text = 'Sentence one. '.repeat(200);
    const chunks = chunkText(text, 1000, 150);
    chunks.forEach((c) => expect(c.length).toBeGreaterThan(0));
  });
});
