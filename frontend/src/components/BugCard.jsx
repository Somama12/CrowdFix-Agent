import React, { useState } from 'react';

function BugCard({ bug, onApprove }) {
  const [proofOfWork, setProofOfWork] = useState('');

  const handleSubmit = () => {
    if (proofOfWork) {
      onApprove(bug, proofOfWork);
    }
  };

  return (
    <div className="p-4 mb-4 bg-gray-800 rounded-lg shadow">
      <h3 className="text-lg font-semibold">{bug.title}</h3>
      <p className="text-sm text-gray-400">Repo: {bug.repo}</p>
      <p className="text-sm text-gray-400">Severity: {bug.severity}</p>
      <p className="text-sm text-gray-400">Reward: {bug.reward}</p>
      <p className="text-sm text-gray-400">Required Skills: {bug.matched_skills.join(', ')}</p>
      <input
        type="text"
        value={proofOfWork}
        onChange={(e) => setProofOfWork(e.target.value)}
        placeholder="Enter GitHub PR or commit URL"
        className="mt-2 w-full p-2 bg-gray-700 rounded text-white"
      />
      <button
        onClick={handleSubmit}
        disabled={!proofOfWork}
        className={`mt-2 px-4 py-2 rounded ${
          proofOfWork ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-600 cursor-not-allowed'
        }`}
      >
        Approve Bounty
      </button>
    </div>
  );
}

export default BugCard;