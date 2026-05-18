import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, setUser, authFetch, logout } = useAuth();
  const navigate = useNavigate();
  const [hosting, setHosting] = useState([]);
  const [joined, setJoined] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    authFetch('/api/outings/user/hosting').then(r => r.json()).then(setHosting);
    authFetch('/api/outings/user/joined').then(r => r.json()).then(setJoined);
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    const res = await authFetch('/api/users/me', { method: 'PUT', body: JSON.stringify(form) });
    const data = await res.json();
    if (res.ok) { setUser(data); setEditing(false); }
    setSaving(false);
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="avatar avatar-lg">{user?.name?.[0]?.toUpperCase()}</div>
        <div>
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>
          {user?.bio && <p style={{ marginTop: '.3rem', color: '#374151' }}>{user.bio}</p>}
        </div>
        <button className="btn btn-outline btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setEditing(e => !e)}>
          {editing ? 'Cancel' : 'Edit profile'}
        </button>
      </div>

      {editing && (
        <div className="card form-card" style={{ marginBottom: '1.5rem' }}>
          <form onSubmit={saveProfile}>
            <div className="form-group">
              <label>Name</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>Bio (optional)</label>
              <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell others a bit about yourself…" />
            </div>
            <button className="btn btn-primary form-submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          </form>
        </div>
      )}

      <div className="profile-section">
        <h3>Outings you're hosting ({hosting.length})</h3>
        {hosting.length === 0
          ? <p className="empty-state">You haven't created any outings yet.</p>
          : (
            <div className="profile-outings">
              {hosting.map(o => (
                <div key={o.id} className="profile-outing-row" onClick={() => navigate(`/outings/${o.id}`)}>
                  <div className="profile-outing-info">
                    <strong>{o.title}</strong>
                    <span>{formatDate(o.date)} · {o.location}</span>
                  </div>
                  <span style={{ fontSize: '.82rem', color: '#6b7280' }}>{o.attendees.length} going</span>
                </div>
              ))}
            </div>
          )
        }
      </div>

      <div className="profile-section">
        <h3>Outings you've joined ({joined.length})</h3>
        {joined.length === 0
          ? <p className="empty-state">You haven't joined any outings yet. <span style={{ color: '#ff6b35', cursor: 'pointer' }} onClick={() => navigate('/')}>Browse outings →</span></p>
          : (
            <div className="profile-outings">
              {joined.map(o => (
                <div key={o.id} className="profile-outing-row" onClick={() => navigate(`/outings/${o.id}`)}>
                  <div className="profile-outing-info">
                    <strong>{o.title}</strong>
                    <span>{formatDate(o.date)} · {o.location}</span>
                  </div>
                  <span style={{ fontSize: '.82rem', color: '#6b7280' }}>by {o.hostName}</span>
                </div>
              ))}
            </div>
          )
        }
      </div>

      <button className="btn btn-danger btn-sm" onClick={() => { logout(); navigate('/'); }}>Log out</button>
    </div>
  );
}
