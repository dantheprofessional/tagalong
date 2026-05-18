import React from 'react';
import { useNavigate } from 'react-router-dom';

const CATEGORY_ICONS = {
  Restaurant: '🍽️', Cafe: '☕', Bar: '🍺', Park: '🌳',
  Museum: '🏛️', Movie: '🎬', Concert: '🎵', Sports: '⚽', Other: '📍',
};

export default function OutingCard({ outing }) {
  const navigate = useNavigate();
  const isFull = outing.maxAttendees && outing.attendees.length >= outing.maxAttendees;
  const date = new Date(outing.date);
  const dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="card outing-card" onClick={() => navigate(`/outings/${outing.id}`)}>
      <div className="outing-category">
        {CATEGORY_ICONS[outing.category] || '📍'} {outing.category}
      </div>
      <div className="outing-title">{outing.title}</div>
      {outing.description && <div className="outing-desc">{outing.description}</div>}
      <div className="outing-meta">
        <div className="outing-meta-row">📅 {dateStr} at {timeStr}</div>
        <div className="outing-meta-row">📍 {outing.location}</div>
        <div className="outing-meta-row">👤 Hosted by {outing.hostName}</div>
      </div>
      <div className="outing-footer">
        <span className="attendees-count">
          {outing.attendees.length} going
          {outing.maxAttendees ? ` / ${outing.maxAttendees} max` : ''}
        </span>
        {isFull && <span className="full-badge">Full</span>}
      </div>
    </div>
  );
}
