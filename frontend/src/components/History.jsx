import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import api from '../services/api';

export default function History({ refreshKey }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api.get('/query/history', { params: { limit: 10 } })
      .then((res) => setItems(res.data.items))
      .catch(() => setItems([]));
  }, [refreshKey]);

  return (
    <div className="panel">
      <div className="panel-header"><h2>Recent questions</h2></div>
      <ul className="list">
        {items.length === 0 && <li className="empty-state">Questions you ask will show up here.</li>}
        {items.map((h) => (
          <li key={h._id} className="history-row">
            <p className="history-question">{h.question}</p>
            <div className="history-answer">
              <ReactMarkdown>{h.answer}</ReactMarkdown>
            </div>
            <span className="mono dim-text">{new Date(h.createdAt).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
