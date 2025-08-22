import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { AuthContext } from '../AuthContext.jsx';

function LoginPage() {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { login, user, logout } = useContext(AuthContext);

  const handleLogin = () => {
    if (userId && password) {
      login({ userId }); // Mock login, stores userId in localStorage
      navigate('/dashboard');
    } else {
      alert('Please enter a user ID and password');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar user={user} logout={logout} />
      <div className="max-w-md mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-6 text-center">Login to CrowdFix Agent</h1>
        <div className="p-6 bg-gray-800 rounded-xl shadow-lg">
          <div className="mb-4">
            <label className="block text-gray-300 mb-2">User ID</label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full p-3 bg-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your user ID"
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-300 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 bg-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your password"
            />
          </div>
          <button
            onClick={handleLogin}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg text-white font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;