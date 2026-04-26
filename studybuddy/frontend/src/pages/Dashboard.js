import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import HomePanel from '../components/Dashboard/HomePanel';
import ChatPanel from '../components/Chat/ChatPanel';
import TimerPanel from '../components/Timer/TimerPanel';
import TodoPanel from '../components/Todo/TodoPanel';
import ProgressPanel from '../components/Progress/ProgressPanel';
import ClassroomPanel from '../components/Classroom/ClassroomPanel';
import PdfPanel from '../components/Chat/PdfPanel';
import TimetablePanel from '../components/Dashboard/TimetablePanel';

const NAV = [
  { id: 'home', label: 'Dashboard', icon: '🏠' },
  { id: 'chat', label: 'AI Chat', icon: '🤖' },
  { id: 'pdf', label: 'PDF Summarizer', icon: '📄' },
  { id: 'timer', label: 'Focus Timer', icon: '⏱️' },
  { id: 'todo', label: 'To-do List', icon: '✅' },
  { id: 'progress', label: 'Progress', icon: '📈' },
  { id: 'timetable', label: 'Timetable', icon: '📅' },
  { id: 'classroom', label: 'Classroom', icon: '🎥' },
];

export default function Dashboard() {
  const { user, logout, addPoints } = useAuth();
  const [active, setActive] = useState('home');
  const [theme, setTheme] = useState('light');

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  const panels = {
    home: <HomePanel onNavigate={setActive} />,
    chat: <ChatPanel addPoints={addPoints} />,
    pdf: <PdfPanel addPoints={addPoints} />,
    timer: <TimerPanel addPoints={addPoints} />,
    todo: <TodoPanel addPoints={addPoints} />,
    progress: <ProgressPanel />,
    timetable: <TimetablePanel />,
    classroom: <ClassroomPanel user={user} />,
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>StudyBuddy</h1>
          <p>AI Study Assistant</p>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(n => (
            <button key={n.id} className={`nav-btn ${active === n.id ? 'active' : ''}`}
              onClick={() => setActive(n.id)}>
              <span>{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-pts">{user?.points || 0} pts</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-content">
        <div className="topbar">
          <h2>{NAV.find(n => n.id === active)?.label}</h2>
          <div className="topbar-actions">
            <button className="theme-btn" onClick={toggleTheme} title="Toggle theme">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <button className="btn btn-secondary btn-sm" onClick={logout}>Log out</button>
          </div>
        </div>
        <div className="page-content">
          {panels[active]}
        </div>
      </div>
    </div>
  );
}
