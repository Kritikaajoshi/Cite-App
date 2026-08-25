import { useState } from 'react';
import api from '../services/api';

export default function UploadForm({ onUploaded }) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));
    const content = await file.text();
    setText(content);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/documents', { title, text });
      setTitle('');
      setText('');
      onUploaded?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel">
      <div className="panel-header"><h2>Add a document</h2></div>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>

        <div className="field">
          <label htmlFor="file">Upload a .txt file (optional)</label>
          <input id="file" type="file" accept=".txt,text/plain" onChange={handleFile} />
        </div>

        <div className="field">
          <label htmlFor="text">Or paste the text directly</label>
          <textarea
            id="text"
            rows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste an article, a set of notes, documentation, anything you want to ask questions about."
            required
          />
          <span className="hint">{text.length} characters {text.length > 0 && text.length < 20 ? '(needs at least 20)' : ''}</span>
        </div>

        {error && <p className="error-text">{error}</p>}

        <button type="submit" className="primary-btn" disabled={loading}>
          {loading ? 'Processing (chunking + embedding)…' : 'Add document'}
        </button>
      </form>
    </div>
  );
}
