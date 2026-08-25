import api from '../services/api';

export default function DocumentList({ documents, selectedId, onSelect, onChanged }) {
  async function remove(id, e) {
    e.stopPropagation();
    await api.delete(`/documents/${id}`);
    onChanged?.();
  }

  return (
    <div className="panel">
      <div className="panel-header"><h2>Your documents</h2></div>
      <ul className="list">
        <li
          className={`list-row selectable ${selectedId === null ? 'active' : ''}`}
          onClick={() => onSelect(null)}
        >
          <span>All documents</span>
        </li>
        {documents.length === 0 && (
          <li className="empty-state">Nothing uploaded yet, add one on the right.</li>
        )}
        {documents.map((doc) => (
          <li
            key={doc._id}
            className={`list-row selectable ${selectedId === doc._id ? 'active' : ''}`}
            onClick={() => onSelect(doc._id)}
          >
            <div className="doc-info">
              <span>{doc.title}</span>
              <span className={`status-tag status-${doc.status}`}>{doc.status}</span>
              {doc.status === 'ready' && (
                <span className="mono dim-text">{doc.chunkCount} chunks</span>
              )}
            </div>
            <button className="text-btn" onClick={(e) => remove(doc._id, e)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
