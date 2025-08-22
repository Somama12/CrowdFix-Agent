import React from 'react';

const SkillCard = ({ skills }) => (
  <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
    <h2 className="text-xl font-semibold mb-4">Your Skills</h2>
    {skills.map((skill, idx) => (
      <span key={idx} className="inline-block bg-blue-600 text-white px-3 py-1 rounded-full mr-2 mb-2">
        {skill}
      </span>
    ))}
  </div>
);

export default SkillCard;