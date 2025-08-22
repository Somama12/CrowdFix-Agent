import React, { useState, useEffect, useContext } from 'react';
import Navbar from './Navbar.jsx';
import { AuthContext } from '../AuthContext.jsx';

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const { user, logout } = useContext(AuthContext);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch('/api/leaderboard');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        setLeaderboard(data);
      } catch (error) {
        console.error('[Frontend] Leaderboard fetch error:', error);
        setLeaderboard([{ user_id: 'default_user', skills: ['JavaScript', 'Python'], points: 0, badges: [] }]);
      }
    };
    fetchLeaderboard();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar user={user} logout={logout} />
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center">Leaderboard</h1>
        <div className="p-6 bg-gray-800 rounded-xl shadow-lg">
          {leaderboard.map((user, index) => (
            <div key={user.user_id} className="flex justify-between items-center mb-4 p-4 bg-gray-700 rounded-lg">
              <span>{index + 1}. {user.user_id} ({user.skills.join(', ')})</span>
              <span>{user.points} points {user.badges.length ? `(${user.badges.join(', ')})` : ''}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;