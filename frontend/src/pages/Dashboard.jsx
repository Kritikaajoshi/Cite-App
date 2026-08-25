import { useEffect, useState } from 'react';
import api from '../services/api';
import UploadForm from '../components/UploadForm';
import DocumentList from '../components/DocumentList';
import AskPanel from '../components/AskPanel';
import History from '../components/History';

export default function Dashboard() {
  const [documents, setDocuments] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [historyKey, setHistoryKey] = useState(0);

  async function loadDocuments() {
    const { data } = await api.get('/documents');
    setDocuments(data.documents);
  }

  useEffect(() => { loadDocuments(); }, []);

  const selectedDoc = documents.find((d) => d._id === selectedId);

  return (
    <div className="dashboard">
      <div className="hero">
        <span className="eyebrow">Document Q&amp;A</span>
        <h1>Ask your documents anything.</h1>
        <p className="hero-sub">
          Upload a document, ask a question, and get an answer grounded in exactly what it says,
          with the source passages shown alongside it.
        </p>
      </div>

      <div className="grid-2">
        <div className="stack">
          <UploadForm onUploaded={loadDocuments} />
          <DocumentList
            documents={documents}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onChanged={loadDocuments}
          />
        </div>
        <div className="stack">
          <AskPanel
            selectedDocId={selectedId}
            selectedDocTitle={selectedDoc?.title}
            onAsked={() => setHistoryKey((k) => k + 1)}
          />
          <History refreshKey={historyKey} />
        </div>
      </div>
    </div>
  );
}
