import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { AuthContext } from '../AuthContext.jsx';

function LandingPage() {
  const [file, setFile] = useState(null);
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      alert('Please select a resume file');
      return;
    }
    const userId = user ? user.userId : 'default_user';
    const formData = new FormData();
    formData.append('file', file);
    formData.append('user_id', userId);
    try {
      const response = await fetch('/api/upload_resume', {
        method: 'POST',
        body: formData
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      console.log('[Frontend] Resume uploaded, skills:', result.skills);
      navigate('/dashboard');
    } catch (error) {
      console.error('[Frontend] Resume upload error:', error);
      alert('Failed to upload resume. Using default skills.');
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar user={user} logout={logout} />
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center animate-fade-in">
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            CrowdFix Agent
          </h1>
          <h2 className="text-2xl md:text-3xl font-semibold mb-8 text-gray-300">
            Your AI-Powered Bug Bounty Assistant
          </h2>
          <p className="text-lg md:text-xl mb-10 text-gray-400 max-w-3xl mx-auto">
            Unlock open-source opportunities with CrowdFix Agent. Upload your resume, get matched with GitHub issues, earn bounties, and climb the leaderboard—all powered by AI.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              className="p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
            />
            <button
              onClick={handleUpload}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg text-white font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
            >
              Upload Resume & Start
            </button>
          </div>
        </div>
        {/* Feature Section */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <h3 className="text-xl font-semibold mb-3 text-blue-400">Smart Skill Matching</h3>
            <p className="text-gray-400">Upload your resume to instantly match with bugs that fit your skills.</p>
          </div>
          <div className="p-6 bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <h3 className="text-xl font-semibold mb-3 text-blue-400">Earn Bounties</h3>
            <p className="text-gray-400">Contribute to open-source projects and earn rewards for fixing bugs.</p>
          </div>
          <div className="p-6 bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <h3 className="text-xl font-semibold mb-3 text-blue-400">Track & Compete</h3>
            <p className="text-gray-400">Monitor your progress and compete on the leaderboard with points and badges.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;