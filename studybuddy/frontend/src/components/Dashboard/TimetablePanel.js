import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIMES = ['8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

function makeGrid() {
  const grid = {};
  TIMES.forEach(t => { grid[t] = {}; DAYS.forEach(d => { grid[t][d] = ''; }); });
  return grid;
}

export default function TimetablePanel() {
  const [grid, setGrid] = useState(makeGrid());
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    axios.get(`${API}/timetable`).then(res => {
      if (res.data.slots?.length) {
        const g = makeGrid();
        res.data.slots.forEach(s => { if (g[s.time]) g[s.time][s.day] = s.subject; });
        setGrid(g);
      }
    }).catch(() => {});
  }, []);

  const update = (time, day, val) => {
    setGrid(prev => ({ ...prev, [time]: { ...prev[time], [day]: val } }));
    setSaved(false);
  };

  const save = async () => {
    const slots = [];
    TIMES.forEach(t => DAYS.forEach(d => { if (grid[t][d]) slots.push({ time: t, day: d, subject: grid[t][d] }); }));
    try {
      await axios.post(`${API}/timetable`, { slots });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
  };

  const clear = () => { setGrid(makeGrid()); setSaved(false); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>Click any cell to add a subject or activity</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={clear}>Clear</button>
          <button className="btn btn-primary btn-sm" onClick={save}>
            {saved ? '✓ Saved!' : 'Save timetable'}
          </button>
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="timetable">
          <thead>
            <tr>
              <th style={{ width: 60 }}>Time</th>
              {DAYS.map(d => <th key={d}>{d.slice(0, 3)}</th>)}
            </tr>
          </thead>
          <tbody>
            {TIMES.map(t => (
              <tr key={t}>
                <td style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: '6px 4px', whiteSpace: 'nowrap' }}>{t}</td>
                {DAYS.map(d => (
                  <td key={d} style={{ background: grid[t][d] ? 'var(--purple-light)' : undefined }}>
                    <input
                      type="text"
                      value={grid[t][d]}
                      onChange={e => update(t, d, e.target.value)}
                      placeholder=""
                      style={{ color: grid[t][d] ? 'var(--purple)' : undefined, fontWeight: grid[t][d] ? 500 : 400 }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
