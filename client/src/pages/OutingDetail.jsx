import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CATEGORY_ICONS = {
  Restaurant: '🍽️', Cafe: '☕', Bar: '🍺', Park: '🌳',
  Museum: '🏛️', Movie: '🎬', Concert: '🎵', Sports: '⚽', Other: '📍',
};

export default function OutingDetail() {
  const { id } = useParams();
  const { user, authFetch } = useAuth();
  const navigate = useNavigate();
  const [outing, setOuting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/outings/${id}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => { setOuting(data); setLoading(false); });
  }, [id]);

  if (loading) return <div className="loading">Loading…</div>;
  if (!outing) return <div className="loading">Outing not found.</div>;

  const isHost = user?.id === outing.hostId;
  const isJoined = user && outing.attendees.includes(user.id);
  const isFull = outing.maxAttendees && outing.attendees.length >= outing.maxAttendees;
  const date = new Date(outing.date);
  const dateStr = date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  async function handleRsvp() {
    if (!user) { navigate('/login'); return; }
    setRsvpLoading(true);
    setError('');
    try {
      const method = isJoined ? 'DELETE' : 'POST';
      const res = await authFetch(`/api/outings/${id}/rsvp`, { method });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setOuting(prev => ({ ...prev, attendees: data.attendees }));
    } finally {
      setRsvpLoading(false);
    }
  }

  return (
    <div className="detail-page">
      <div className="detail-header">
        <div className="outing-category">
          {CATEGORY_ICONS[outing.category] || '📍'} {outing.category}
        </div>
        <h1>{outing.title}</h1>
      </div>

      <div className="card detail-card">
        <div className="detail-meta">
          <div className="detail-meta-item">📅 <span><strong>{dateStr}</strong> at {timeStr}</span></div>
          <div className="detail-meta-item">📍 <span>{outing.location}</span></div>
          <div className="detail-meta-item">
            👤 <span>Hosted by <strong>{outing.hostName}</strong></span>
          </div>
          {outing.maxAttendees && (
            <div className="detail-meta-item">
              👥 <span>
                <strong>{outing.attendees.length}</strong> / {outing.maxAttendees} spots filled
                {isFull && !isJoined && ' — Full'}
              </span>
            </div>
          )}
          {!outing.maxAttendees && (
            <div className="detail-meta-item">👥 <span><strong>{outing.attendees.length}</strong> going</span></div>
          )}
        </div>

        {outing.description && (
          <div className="detail-desc">{outing.description}</div>
        )}
      </div>

      <div className="card detail-card">
        <div className="attendees-section">
          <h3>Who's going ({outing.attendeeDetails?.length || outing.attendees.length})</h3>
          <div className="attendees-list">
            {(outing.attendeeDetails || []).map(a => (
              <div key={a.id} className="attendee-chip">
                <div className="avatar">{a.name[0].toUpperCase()}</div>
                {a.name}
                {a.id === outing.hostId && <span className="host-badge">host</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {!isHost && (
        <div className="card detail-card rsvp-section">
          {error && <p className="form-error">{error}</p>}
          {!user && (
            <>
              <p className="rsvp-note">Sign in to join this outing.</p>
              <button className="btn btn-primary" onClick={() => navigate('/login')}>Log in to join</button>
            </>
          )}
          {user && isJoined && (
            <>
              <p className="rsvp-note">You're going! 🎉</p>
              <button className="btn btn-danger btn-sm" onClick={handleRsvp} disabled={rsvpLoading}>
                {rsvpLoading ? 'Leaving…' : 'Leave outing'}
              </button>
            </>
          )}
          {user && !isJoined && (
            <>
              {isFull
                ? <p className="rsvp-note">This outing is full.</p>
                : <button className="btn btn-primary" onClick={handleRsvp} disabled={rsvpLoading}>
                    {rsvpLoading ? 'Joining…' : '✋ Join this outing'}
                  </button>
              }
            </>
          )}
        </div>
      )}
      {isHost && (
        <div className="card detail-card">
          <p className="host-badge">You're hosting this outing.</p>
        </div>
      )}
    </div>
  );
}
