import React from 'react';
import { ProgressIndicator } from './ProgressIndicator';

interface MatchAnalysisProps {
  result: {
    match_strength: 'Strong' | 'Medium' | 'Weak';
    matching_skills: string[];
    gaps: string[];
    explanation: string;
  };
  onTailor: () => void;
  onSkip: () => void;
  onRevert?: () => void;
}

export const MatchAnalysis: React.FC<MatchAnalysisProps> = ({ result, onTailor, onSkip, onRevert }) => {
  const strengthColors = {
    Strong: 'text-green-600',
    Medium: 'text-yellow-600',
    Weak: 'text-red-600'
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      <ProgressIndicator currentStep="Match" />

      <div className="p-6 bg-white rounded-xl shadow-md space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold">Match Analysis</h1>
            <p className="text-sm text-gray-500 italic">Conservative assessment based on your resume.</p>
          </div>
          <span className="text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-1 rounded">
            Based on your resume + JD
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="font-semibold">Match Strength:</span>
          <span className={`font-bold ${strengthColors[result.match_strength]}`}>
            {result.match_strength}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="font-semibold text-green-700">What fits:</h2>
            <ul className="list-disc list-inside text-sm">
              {result.matching_skills.map((skill, i) => (
                <li key={i}>{skill}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-red-700">Gaps or weak areas:</h2>
            <ul className="list-disc list-inside text-sm">
              {result.gaps.map((gap, i) => (
                <li key={i}>{gap}</li>
              ))}
            </ul>
          </div>

          <div className="bg-blue-50 p-4 rounded text-sm text-blue-800">
            <p>{result.explanation}</p>
          </div>
        </div>

        <div className="flex justify-between items-center pt-4">
          <div className="flex space-x-4">
            <button
              onClick={onTailor}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Tailor my resume
            </button>
            <button
              onClick={onSkip}
              className="text-gray-600 hover:underline text-sm"
            >
              Skip this job
            </button>
          </div>
          {onRevert && (
            <button onClick={onRevert} className="text-xs text-gray-400 hover:text-gray-600">
              Revert
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
