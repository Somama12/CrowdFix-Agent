import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Confetti from 'react-confetti';
import SkillCard from './components/SkillCard.jsx';
import BugCard from './components/BugCard.jsx';
import ProgressTracker from './components/ProgressTracker.jsx';
import Leaderboard from './Leaderboard.jsx';

function App() {
  const [data, setData] = useState({ skills: [], bugs: [], progress: [], points: 0 });
  const [showConfetti, setShowConfetti] = useState(false);
  const userId = "default_user"; // Replace with dynamic user ID (e.g., from auth)
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('[Frontend] Fetching /api/data');
        const response = await fetch(`/api/data?user_id=${userId}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        console.log('[Frontend] Fetched data:', result);
        setData(result);
      } catch (error) {
        console.error('[Frontend] Fetch error:', error);
        setData({
          skills: ['JavaScript', 'Python'],
          bugs: [
            { id: 1, title: 'Fix React state bug', repo: 'portiaAI/portia-sdk-python', severity: 'High', reward: '$50', matched_skills: ['JavaScript'] },
            { id: 2, title: 'Optimize API endpoint', repo: 'portiaAI/portia-agent-examples', severity: 'Medium', reward: '$30', matched_skills: ['Python'] }
          ],
          progress: ['Fetched bugs', 'Matched to skills'],
          points: 0
        });
      }
    };
    fetchData();
  }, []);

  const handleApprove = async (bug, proofOfWork) => {
    try {
      console.log('[Frontend] Approving bug:', bug.id);
      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('proof_of_work', proofOfWork);
      const response = await fetch(`/api/approve/${bug.id}`, {
        method: 'POST',
        body: formData
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      console.log('[Frontend] Approval response:', result);
      setData(prev => ({
        ...prev,
        progress: result.progress || [...prev.progress, `Approved: ${bug.title}`],
        points: result.points || prev.points
      }));
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    } catch (error) {
      console.error('[Frontend] Approval error:', error);
      setData(prev => ({
        ...prev,
        progress: [...prev.progress, `Approved: ${bug.title}`]
      }));
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-6">
      {showConfetti && <Confetti width={window.innerWidth} height={window.innerHeight} />}
      <h1 className="text-4xl font-bold mb-8">CrowdFix Agent Dashboard</h1>
      <button
        onClick={() => navigate('/')}
        className="mb-4 px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
      >
        Back to Landing Page
      </button>
      <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <SkillCard skills={data.skills} />
          <div className="mt-4 p-4 bg-gray-800 rounded-lg">
            <h2 className="text-xl font-semibold">Your Points: {data.points}</h2>
          </div>
        </div>
        <div className="col-span-2">
          <h2 className="text-xl font-semibold mb-4">Recommended Bounties</h2>
          {data.bugs
            .sort((a, b) => {
              const severityOrder = { High: 1, Medium: 2, Low: 3 };
              return severityOrder[a.severity] - severityOrder[b.severity];
            })
            .map(bug => (
              <BugCard key={bug.id} bug={bug} onApprove={handleApprove} />
            ))}
          <ProgressTracker progress={data.progress} />
          <Leaderboard />
        </div>
      </div>
    </div>
  );
}

export default App;