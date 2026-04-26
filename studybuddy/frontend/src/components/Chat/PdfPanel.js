import React, { useState } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function PdfPanel({ addPoints }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [urlInput, setUrlInput] = useState('');
  const [urlResult, setUrlResult] = useState('');
  const [urlLoading, setUrlLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true); setResult(null);
    try {
      const formData = new FormData();
      formData.append('pdf', file);
      const res = await axios.post(`${API}/pdf/summarize`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
      addPoints && addPoints(15);
    } catch (err) {
      alert('Failed to summarize. Make sure backend is running and OpenAI key is set.');
    } finally { setLoading(false); }
  };

  const handleUrlSummarize = async () => {
    if (!urlInput.trim()) return;
    setUrlLoading(true); setUrlResult('');
    try {
      const res = await axios.post(`${API}/chat/summarize-url`, { url: urlInput });
      setUrlResult(res.data.summary);
      addPoints && addPoints(10);
    } catch (err) {
      setUrlResult('Failed to summarize URL.');
    } finally { setUrlLoading(false); }
  };

  return (
    <div>
      <div className="card">
        <h3>📄 PDF Summarizer</h3>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
          Upload any PDF — lecture notes, textbooks, articles — and get an AI-powered summary, key points, and practice questions.
        </p>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
          <input type="file" accept=".pdf" onChange={e => setFile(e.target.files[0])}
            style={{ flex: 1, padding: '8px' }} />
          <button className="btn btn-primary btn-sm" onClick={handleUpload} disabled={loading || !file}>
            {loading ? 'Analyzing...' : 'Summarize'}
          </button>
        </div>
        {file && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Selected: {file.name}</div>}
        {result && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
              {result.filename} — {result.pages} page{result.pages !== 1 ? 's' : ''}
            </div>
            <div style={{ background: 'var(--bg)', borderRadius: 8, padding: 14, fontSize: 14, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
              {result.analysis}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3>🔗 YouTube / URL Summarizer</h3>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
          Paste a YouTube link or webpage URL to get a summary and key takeaways.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <input type="text" value={urlInput} onChange={e => setUrlInput(e.target.value)}
            placeholder="https://youtube.com/watch?v=..." />
          <button className="btn btn-primary btn-sm" onClick={handleUrlSummarize} disabled={urlLoading}>
            {urlLoading ? 'Loading...' : 'Summarize'}
          </button>
        </div>
        {urlResult && (
          <div style={{ marginTop: 14, background: 'var(--bg)', borderRadius: 8, padding: 14, fontSize: 14, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
            {urlResult}
          </div>
        )}
      </div>
    </div>
  );
}
