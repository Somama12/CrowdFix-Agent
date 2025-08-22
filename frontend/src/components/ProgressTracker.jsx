import React from 'react';

const ProgressTracker = ({ progress }) => (
  <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
    <h2 className="text-xl font-semibold mb-4">Progress</h2>
    {progress.map((step, idx) => (
      <p key={idx} className="text-gray-300 mb-2">✓ {step}</p>
    ))}
  </div>
);

export default ProgressTracker;