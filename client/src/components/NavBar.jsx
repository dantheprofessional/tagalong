import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <span>🤝</span> TagAlong
        </Link>
        <div className="navbar-links">
          <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
            Browse
          </NavLink>
          {user ? (
            <>
              <NavLink to="/create" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                + New Outing
              </NavLink>
              <NavLink to="/profile" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                {user.name.split(' ')[0]}
              </NavLink>
              <button onClick={handleLogout} className="nav-link btn-nav" style={{ cursor: 'pointer', border: 'none' }}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                Log in
              </NavLink>
              <NavLink to="/register" className="nav-link btn-nav">
                Sign up
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
