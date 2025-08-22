import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar({ user, logout }) {
  const navigate = useNavigate();

  return (
    <nav className="bg-gray-800 shadow-lg p-4 sticky top-0 z-50 animate-slide-in">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold text-white bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
          CrowdFix Agent
        </Link>
        {/* Links */}
        <div className="flex space-x-4">
          <Link to="/" className="text-gray-300 hover:text-white transition">Home</Link>
          <Link to="/dashboard" className="text-gray-300 hover:text-white transition">Dashboard</Link>
          <Link to="/leaderboard" className="text-gray-300 hover:text-white transition">Leaderboard</Link>
          {user ? (
            <>
              <Link to="/profile" className="text-gray-300 hover:text-white transition">Profile ({user.userId})</Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="text-gray-300 hover:text-white transition"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="text-gray-300 hover:text-white transition">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;