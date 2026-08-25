import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import api from '../services/api';

export default function AskPanel({ selectedDocId, selectedDocTitle, onAsked }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(null);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAsk(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    setAnswer(null);
    try {
      const { data } = await api.post('/query', { question, documentId: selectedDocId });
      setAnswer(data.answer);
      setSources(data.sources);
      onAsked?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Ask</h2>
        <span className="badge">{selectedDocId ? `Searching: ${selectedDocTitle}` : 'Searching: all documents'}</span>
      </div>

      <form onSubmit={handleAsk}>
        <div className="field">
          <textarea
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about your document…"
            required
          />
        </div>
        <button type="submit" className="primary-btn" disabled={loading}>
          {loading ? 'Retrieving and answering…' : 'Ask'}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      {answer && (
        <div className="answer-block">
          <div className="answer-text">
            <ReactMarkdown>{answer}</ReactMarkdown>
          </div>

          {sources.length > 0 && (
            <div className="sources-block">
              <h3 className="sources-heading">Sources</h3>
              {sources.map((s, i) => (
                <div key={i} className="source-card">
                  <div className="source-header">
                    <span className="source-num">[{i + 1}]</span>
                    <span className="source-doc">{s.documentTitle}</span>
                    <span className="mono source-score">match: {(s.score * 100).toFixed(0)}%</span>
                  </div>
                  <p className="source-excerpt">{s.excerpt}…</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
