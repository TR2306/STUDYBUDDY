import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function HomePanel({ onNavigate }) {
  const { user } = useAuth();
  const [progress, setProgress] = useState([]);
  const [todos, setTodos] = useState([]);

  useEffect(() => {
    axios.get(`${API}/progress`).then(r => setProgress(r.data)).catch(() => {});
    axios.get(`${API}/todos`).then(r => setTodos(r.data)).catch(() => {});
  }, []);

  const totalMinutes = progress.reduce((a, b) => a + (b.studyMinutes || 0), 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const doneTodos = todos.filter(t => t.completed).length;
  const goalPct = Math.min(Math.round((totalHours / 6) * 100), 100);

  const todayIdx = new Date().getDay();
  const adjustedToday = todayIdx === 0 ? 6 : todayIdx - 1;

  return (
    <div>
      <div className="notif notif-info" style={{ marginBottom: 16 }}>
        👋 Welcome back, {user?.name}! You have {todos.filter(t => !t.completed).length} tasks pending today.
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Study hours</div>
          <div className="stat-val">{totalHours}</div>
          <div className="stat-sub">total logged</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tasks done</div>
          <div className="stat-val">{doneTodos}</div>
          <div className="stat-sub">completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Streak</div>
          <div className="stat-val">{user?.streak || 0}</div>
          <div className="stat-sub">days 🔥</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Points</div>
          <div className="stat-val">{user?.points || 0}</div>
          <div className="stat-sub">earned</div>
        </div>
      </div>

      <div className="card">
        <h3>Weekly study goal</h3>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>
          {totalHours} / 6 hours — {goalPct}%
        </div>
        <div className="progress-bar-wrap">
          <div className="progress-bar" style={{ width: `${goalPct}%` }} />
        </div>
        {goalPct >= 70 && (
          <div className="notif notif-success" style={{ marginTop: 12 }}>
            🎉 You've completed {goalPct}% of your weekly goal — keep going!
          </div>
        )}
      </div>

      <div className="card">
        <h3>This week's streak</h3>
        <div className="streak-row">
          {DAYS.map((d, i) => (
            <div key={d} className={`streak-dot ${i < adjustedToday ? 'done' : i === adjustedToday ? 'today' : 'miss'}`}>
              {d[0]}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('chat')}>
          <h3>🤖 AI Chat</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Ask any question and get step-by-step answers</p>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('timer')}>
          <h3>⏱️ Focus Timer</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Start a Pomodoro session and earn points</p>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('classroom')}>
          <h3>🎥 Classroom</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Study with friends via video call</p>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('pdf')}>
          <h3>📄 PDF Summarizer</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Upload notes and get AI summaries</p>
        </div>
      </div>
    </div>
  );
}
