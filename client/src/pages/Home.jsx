import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OutingCard from '../components/OutingCard';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'Restaurant', 'Cafe', 'Bar', 'Park', 'Museum', 'Movie', 'Concert', 'Sports', 'Other'];

export default function Home() {
  const [outings, setOutings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (search) params.set('search', search);
    fetch(`/api/outings?${params}`)
      .then(r => r.json())
      .then(data => { setOutings(data); setLoading(false); });
  }, [category, search]);

  return (
    <>
      <div className="hero">
        <h1>Don't go <em>alone</em>.<br />Find your TagAlong.</h1>
        <p>Browse upcoming outings or create one — restaurants, parks, movies, and more.</p>
        {!user && (
          <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => navigate('/register')}>Get started free</button>
            <button className="btn btn-outline" onClick={() => navigate('/login')}>Log in</button>
          </div>
        )}
        {user && (
          <button className="btn btn-primary" onClick={() => navigate('/create')}>
            + Plan an outing
          </button>
        )}
      </div>

      <div className="filters">
        <input
          className="search-input"
          placeholder="Search outings…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {CATEGORIES.map(c => (
          <button
            key={c}
            className={'filter-pill' + (category === c ? ' active' : '')}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Finding outings…</div>
      ) : (
        <div className="outings-grid">
          {outings.length === 0 ? (
            <div className="no-outings">
              <h3>No outings found</h3>
              <p>Try a different filter, or be the first to plan one!</p>
              {user && (
                <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/create')}>
                  + Create outing
                </button>
              )}
            </div>
          ) : (
            outings.map(o => <OutingCard key={o.id} outing={o} />)
          )}
        </div>
      )}
    </>
  );
}
