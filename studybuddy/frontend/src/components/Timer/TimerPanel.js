import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const MODES = [
  { label: 'Pomodoro 25', mins: 25 },
  { label: 'Deep work 50', mins: 50 },
  { label: 'Short break 5', mins: 5 },
];

export default function TimerPanel({ addPoints }) {
  const [mode, setMode] = useState(0);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    setSeconds(MODES[mode].mins * 60);
    setRunning(false); setDone(false);
    clearInterval(intervalRef.current);
  }, [mode]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            setDone(true);
            handleComplete();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const handleComplete = async () => {
    addPoints && addPoints(20);
    const today = new Date().toISOString().split('T')[0];
    try {
      await axios.post(`${API}/progress/log`, {
        date: today,
        studyMinutes: MODES[mode].mins,
        sessionsCompleted: 1
      });
    } catch (err) {}
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('StudyBuddy', { body: `Session complete! +20 points earned 🎉` });
    }
  };

  const pad = n => String(n).padStart(2, '0');
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const total = MODES[mode].mins * 60;
  const pct = Math.round(((total - seconds) / total) * 100);

  const requestNotifPermission = () => {
    if ('Notification' in window) Notification.requestPermission();
  };

  return (
    <div>
      <div className="card">
        <div className="timer-modes">
          {MODES.map((m, i) => (
            <div key={i} className={`mode-chip ${mode === i ? 'active' : ''}`}
              onClick={() => { if (!running) setMode(i); }}>
              {m.label}
            </div>
          ))}
        </div>

        <div className="timer-display">
          <div className="timer-num">{pad(mins)}:{pad(secs)}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
            {done ? '🎉 Session complete! +20 points earned' : running ? `${pct}% complete — stay focused!` : 'Ready to focus'}
          </div>
        </div>

        <div className="progress-bar-wrap" style={{ margin: '12px 0' }}>
          <div className="progress-bar" style={{ width: `${pct}%` }} />
        </div>

        <div className="timer-btns">
          <button className="btn btn-primary" onClick={() => { setRunning(r => !r); setDone(false); requestNotifPermission(); }}>
            {running ? '⏸ Pause' : done ? '🔄 Restart' : '▶ Start'}
          </button>
          <button className="btn btn-secondary" onClick={() => { setRunning(false); setSeconds(MODES[mode].mins * 60); setDone(false); }}>
            Reset
          </button>
        </div>

        {running && (
          <div className="blocker-banner" style={{ marginTop: 16 }}>
            🚫 <strong>Social media blocked</strong> — Complete your session to unlock access. Stay in the zone!
          </div>
        )}
      </div>

      <div className="card">
        <h3>Tips for staying focused</h3>
        <ul style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 2, paddingLeft: 18 }}>
          <li>Put your phone face down</li>
          <li>Use headphones with lo-fi music</li>
          <li>Close all unrelated browser tabs</li>
          <li>Write down what you'll do before starting</li>
          <li>Take a proper break — walk, stretch, drink water</li>
        </ul>
      </div>
    </div>
  );
}
