import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import axios from 'axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function ProgressPanel() {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios.get(`${API}/progress`).then(r => setData(r.data)).catch(() => {});
  }, []);

  const last7 = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().split('T')[0];
    const entry = data.find(e => e.date === key);
    return { label: d.toLocaleDateString('en', { weekday: 'short' }), mins: entry?.studyMinutes || 0, tasks: entry?.tasksCompleted || 0 };
  });

  const chartData = {
    labels: last7.map(d => d.label),
    datasets: [{
      label: 'Study minutes',
      data: last7.map(d => d.mins),
      backgroundColor: '#EEEDFE',
      borderColor: '#534AB7',
      borderWidth: 2,
      borderRadius: 6,
    }]
  };

  const options = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' } },
      x: { grid: { display: false } }
    }
  };

  const totalMins = data.reduce((a, b) => a + (b.studyMinutes || 0), 0);
  const totalTasks = data.reduce((a, b) => a + (b.tasksCompleted || 0), 0);
  const totalSessions = data.reduce((a, b) => a + (b.sessionsCompleted || 0), 0);

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total study time</div>
          <div className="stat-val">{Math.round(totalMins / 60 * 10) / 10}h</div>
          <div className="stat-sub">all time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tasks completed</div>
          <div className="stat-val">{totalTasks}</div>
          <div className="stat-sub">all time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Focus sessions</div>
          <div className="stat-val">{totalSessions}</div>
          <div className="stat-sub">completed</div>
        </div>
      </div>

      <div className="card">
        <h3>Study minutes — last 7 days</h3>
        <Bar data={chartData} options={options} />
      </div>

      <div className="card">
        <h3>Daily breakdown</h3>
        {last7.reverse().map((d, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
            <div style={{ width: 40, color: 'var(--text-muted)', fontSize: 13 }}>{d.label}</div>
            <div style={{ flex: 1 }}>
              <div className="progress-bar-wrap" style={{ marginTop: 0 }}>
                <div className="progress-bar" style={{ width: `${Math.min((d.mins / 120) * 100, 100)}%` }} />
              </div>
            </div>
            <div style={{ width: 60, textAlign: 'right', fontSize: 13, color: 'var(--text-muted)' }}>{d.mins} min</div>
          </div>
        ))}
      </div>
    </div>
  );
}
