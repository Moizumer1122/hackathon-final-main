import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { handleSuccess } from '../utils/utils';
import './Navbar.css';

const Navbar = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const loggedInUser = localStorage.getItem('loggedInUser');
    if (token && loggedInUser) {
      setIsAuthenticated(true);
      setUserName(loggedInUser);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('loggedInUser');
    setIsAuthenticated(false);
    setUserName('');
    handleSuccess('Successfully logged out');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <span className="brand-icon">🚀</span>
          <span className="brand-text">CommunityHub</span>
        </div>
        
        {isAuthenticated && (
          <div className="navbar-links">
            <button className="nav-link feed-btn" onClick={() => navigate('/feed')}>
              <span className="btn-icon">📰</span>
              Feed
            </button>
            <button className="nav-link create-btn" onClick={() => navigate('/create-post')}>
              <span className="btn-icon">✍️</span>
              Create Post
            </button>
          </div>
        )}
        
        <div className="navbar-auth">
          {isAuthenticated ? (
            <div className="user-section">
              <span className="welcome-text">Welcome, {userName}</span>
              <button className="nav-btn logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <>
              <button className="nav-btn login-btn" onClick={() => navigate('/login')}>Log In</button>
              <button className="nav-btn signup-btn" onClick={() => navigate('/signup')}>Sign Up</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
