import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function ChatPanel({ addPoints }) {
  const [messages, setMessages] = useState([
    { role: 'ai', text: "Hi! I'm your StudyBuddy AI 🤖 Ask me anything — I'll explain concepts, solve problems step-by-step, and suggest YouTube resources!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [history, setHistory] = useState([]);
  const msgsRef = useRef();
  const recognitionRef = useRef(null);

  useEffect(() => {
    axios.get(`${API}/chat/history`).then(r => setHistory(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [messages]);

  // Voice input setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognition.onresult = (e) => {
        setInput(e.results[0][0].transcript);
        setListening(false);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
    }
  }, []);

  const toggleVoice = () => {
    if (!recognitionRef.current) return alert('Voice input not supported in this browser');
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      recognitionRef.current.start();
      setListening(true);
    }
  };

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text.slice(0, 300));
      utterance.rate = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const sendMessage = async () => {
    const q = input.trim();
    if (!q || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: q }]);
    setLoading(true);
    try {
      const res = await axios.post(`${API}/chat/ask`, { question: q });
      const answer = res.data.answer;
      setMessages(prev => [...prev, { role: 'ai', text: answer }]);
      speak(answer);
      addPoints && addPoints(5);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: 'Sorry, could not connect to AI. Make sure your OpenAI key is set!' }]);
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="card">
        <h3>AI Study Assistant</h3>
        <div className="chat-messages" ref={msgsRef}>
          {messages.map((m, i) => (
            <div key={i} className={`msg-bubble ${m.role}`}>{m.text}</div>
          ))}
          {loading && <div className="msg-bubble ai" style={{ fontStyle: 'italic', opacity: 0.6 }}>Thinking...</div>}
        </div>
        <div className="chat-input-row">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Ask a question..."
          />
          <button className="btn btn-secondary btn-sm" onClick={toggleVoice} title="Voice input"
            style={{ background: listening ? '#EEEDFE' : undefined }}>
            {listening ? '🔴' : '🎤'}
          </button>
          <button className="btn btn-primary btn-sm" onClick={sendMessage} disabled={loading}>Send</button>
        </div>
      </div>

      {history.length > 0 && (
        <div className="card">
          <h3>Recent questions</h3>
          {history.slice(0, 5).map((h, i) => (
            <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
              <div style={{ fontWeight: 500 }}>{h.question}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
                {new Date(h.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
