import React, { useState, useEffect, useContext } from 'react';
import Navbar from '../components/Navbar.jsx';
import { AuthContext } from '../AuthContext.jsx';

function ProfilePage() {
  const { user, logout } = useContext(AuthContext);
  const userId = user ? user.userId : 'default_user';
  const [profile, setProfile] = useState({ skills: [], points: 0, badges: [] });
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(`/api/data?user_id=${userId}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        setProfile({ skills: data.skills, points: data.points, badges: data.badges || [] });
      } catch (error) {
        console.error('[Frontend] Profile fetch error:', error);
        setProfile({ skills: ['JavaScript', 'Python'], points: 0, badges: [] });
      }
    };
    fetchProfile();
  }, [userId]);

  const handleAddSkill = () => {
    if (newSkill && !profile.skills.includes(newSkill)) {
      setProfile(prev => ({ ...prev, skills: [...prev.skills, newSkill] }));
      setNewSkill('');
      // Note: In a real app, save to backend via API
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar user={user} logout={logout} />
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center">Your Profile</h1>
        <div className="p-6 bg-gray-800 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold mb-4">User: {userId}</h2>
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map(skill => (
                <span key={skill} className="px-3 py-1 bg-blue-600 rounded-full text-sm">
                  {skill}
                </span>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                className="p-2 bg-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Add a new skill"
              />
              <button
                onClick={handleAddSkill}
                className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Add Skill
              </button>
            </div>
          </div>
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Points: {profile.points}</h3>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Badges</h3>
            <div className="flex flex-wrap gap-2">
              {profile.badges.length ? (
                profile.badges.map(badge => (
                  <span key={badge} className="px-3 py-1 bg-purple-600 rounded-full text-sm">
                    {badge}
                  </span>
                ))
              ) : (
                <p className="text-gray-400">No badges yet!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;