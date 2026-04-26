import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function TodoPanel({ addPoints }) {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/todos`).then(r => setTodos(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const addTodo = async () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    try {
      const res = await axios.post(`${API}/todos`, { text });
      setTodos(prev => [res.data, ...prev]);
    } catch {
      setTodos(prev => [{ _id: Date.now(), text, completed: false }, ...prev]);
    }
  };

  const toggleTodo = async (todo) => {
    const updated = { ...todo, completed: !todo.completed };
    setTodos(prev => prev.map(t => t._id === todo._id ? updated : t));
    try {
      await axios.patch(`${API}/todos/${todo._id}`, { completed: updated.completed });
      if (updated.completed) addPoints && addPoints(10);
    } catch {}
  };

  const deleteTodo = async (id) => {
    setTodos(prev => prev.filter(t => t._id !== id));
    try { await axios.delete(`${API}/todos/${id}`); } catch {}
  };

  const done = todos.filter(t => t.completed).length;
  const pct = todos.length ? Math.round((done / todos.length) * 100) : 0;

  return (
    <div>
      <div className="card">
        <h3>Today's tasks</h3>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>
          {done} / {todos.length} completed
        </div>
        <div className="progress-bar-wrap" style={{ marginBottom: 16 }}>
          <div className="progress-bar" style={{ width: `${pct}%` }} />
        </div>

        <div className="todo-input-row">
          <input type="text" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
            placeholder="Add a new task..." />
          <button className="btn btn-primary btn-sm" onClick={addTodo}>Add</button>
        </div>

        {loading ? <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading...</div> : (
          <div className="todo-items">
            {todos.length === 0 && (
              <div style={{ fontSize: 14, color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>
                No tasks yet — add one above!
              </div>
            )}
            {todos.map(todo => (
              <div key={todo._id} className={`todo-item ${todo.completed ? 'done' : ''}`}>
                <div className={`todo-check ${todo.completed ? 'checked' : ''}`}
                  onClick={() => toggleTodo(todo)}>
                  {todo.completed && '✓'}
                </div>
                <span>{todo.text}</span>
                <button className="todo-del" onClick={() => deleteTodo(todo._id)}>×</button>
              </div>
            ))}
          </div>
        )}

        {pct >= 70 && todos.length > 0 && (
          <div className="notif notif-success" style={{ marginTop: 14 }}>
            🔥 You've completed {pct}% of your tasks — amazing work!
          </div>
        )}
      </div>
    </div>
  );
}
