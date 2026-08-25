/**
 * Splits a long piece of text into overlapping chunks, small enough to embed
 * meaningfully, with a bit of overlap so a sentence that spans a chunk
 * boundary isn't lost from both sides. This is a simple character-based
 * chunker, splitting on paragraph or sentence boundaries where possible
 * rather than mid-word.
 */
function chunkText(text, chunkSize = 1000, overlap = 150) {
  const clean = text.replace(/\r\n/g, '\n').trim();
  if (clean.length <= chunkSize) return [clean];

  const chunks = [];
  let start = 0;

  while (start < clean.length) {
    let end = Math.min(start + chunkSize, clean.length);

    // Try to end on a paragraph break, then a sentence break, rather than
    // cutting mid-sentence, if one exists reasonably close to the target end
    if (end < clean.length) {
      const searchWindow = clean.slice(start, end);
      const lastParagraph = searchWindow.lastIndexOf('\n\n');
      const lastSentence = searchWindow.lastIndexOf('. ');
      const breakPoint = lastParagraph > chunkSize * 0.5 ? lastParagraph : lastSentence;
      if (breakPoint > chunkSize * 0.5) {
        end = start + breakPoint + 1;
      }
    }

    chunks.push(clean.slice(start, end).trim());
    start = end - overlap; // step back by the overlap amount for the next chunk
    if (start < 0 || end === clean.length) break;
  }

  return chunks.filter((c) => c.length > 0);
}

module.exports = { chunkText };
