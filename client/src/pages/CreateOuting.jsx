import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Restaurant', 'Cafe', 'Bar', 'Park', 'Museum', 'Movie', 'Concert', 'Sports', 'Other'];

function toLocalDatetimeValue(date) {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export default function CreateOuting() {
  const { authFetch } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    date: toLocalDatetimeValue(Date.now() + 24 * 60 * 60 * 1000),
    category: 'Restaurant',
    maxAttendees: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function set(field) {
    return e => setForm(f => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authFetch('/api/outings', {
        method: 'POST',
        body: JSON.stringify({ ...form, date: new Date(form.date).toISOString() }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to create outing'); return; }
      navigate(`/outings/${data.id}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-page" style={{ maxWidth: 560 }}>
      <h2>Plan an outing</h2>
      <p className="subtitle">Create an outing and invite others to join you.</p>
      <div className="card form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input type="text" placeholder="e.g. Brunch at my favorite spot" value={form.title} onChange={set('title')} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={set('category')}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Max attendees (optional)</label>
              <input type="number" min="2" placeholder="No limit" value={form.maxAttendees} onChange={set('maxAttendees')} />
            </div>
          </div>
          <div className="form-group">
            <label>Location / Address</label>
            <input type="text" placeholder="e.g. Joe's Diner, 123 Main St" value={form.location} onChange={set('location')} required />
          </div>
          <div className="form-group">
            <label>Date & Time</label>
            <input type="datetime-local" value={form.date} onChange={set('date')} required />
          </div>
          <div className="form-group">
            <label>Description (optional)</label>
            <textarea placeholder="Tell people what to expect…" value={form.description} onChange={set('description')} />
          </div>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary form-submit" disabled={loading}>
            {loading ? 'Creating…' : '🎉 Create outing'}
          </button>
        </form>
      </div>
    </div>
  );
}
