import { useMemo, useEffect, useState } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import { Activity } from 'lucide-react';
import './index.css';

// Add animated counter component
function AnimatedNumber({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const duration = 500; // Animation duration in ms
    const steps = 20;
    const increment = (value - displayValue) / steps;
    let current = displayValue;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current += increment;
      setDisplayValue(Math.floor(current));

      if (step >= steps) {
        setDisplayValue(value);
        clearInterval(timer);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value, displayValue]);

  return <>{displayValue.toLocaleString()}</>;
}

export default function App() {
  const { data: candidates, connected } = useWebSocket('ws://localhost:3001');

  const stats = useMemo(() => {
    const totalVotes = candidates.reduce((sum, c) => sum + c.totalVotes, 0);
    return { totalVotes };
  }, [candidates]);

  const sortedCandidates = useMemo(
    () => [...candidates].sort((a, b) => b.totalVotes - a.totalVotes),
    [candidates]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-8 h-8 text-purple-600 animate-pulse" />
              <h1 className="text-3xl font-extrabold text-gray-900">
                Election Analytics Platform
              </h1>
            </div>
            <div className={`px-4 py-2 rounded-full font-semibold text-sm ${
              connected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {connected ? '🟢 Live • Real-Time' : '🔴 Disconnected'}
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold">
            Total Votes: <AnimatedNumber value={stats.totalVotes} />
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            🔴 Updates every 0.5 seconds
          </p>
        </div>

        {/* Candidates Grid */}
        {candidates.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sortedCandidates.map((candidate, idx) => {
              const percentage = stats.totalVotes > 0 
                ? (candidate.totalVotes / stats.totalVotes) * 100 
                : 0;

              return (
                <div
                  key={candidate.candidateId}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition-all transform hover:scale-105"
                >
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-sm font-bold inline-block mb-4 animate-pulse">
                    #{idx + 1}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {candidate.candidateName}
                  </h3>
                  <div className="text-4xl font-extrabold text-purple-600 mb-4">
                    <AnimatedNumber value={candidate.totalVotes} />
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 mb-4 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <p className="text-xl font-semibold text-gray-700 mb-4">
                    {percentage.toFixed(1)}%
                  </p>

                  {/* Sentiment Breakdown */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-green-50 p-2 rounded text-center transform transition-transform hover:scale-110">
                      <p className="text-xs text-gray-600">Positive</p>
                      <p className="text-lg font-bold text-green-600">
                        {candidate.sentimentBreakdown.positive}
                      </p>
                    </div>
                    <div className="bg-gray-50 p-2 rounded text-center transform transition-transform hover:scale-110">
                      <p className="text-xs text-gray-600">Neutral</p>
                      <p className="text-lg font-bold text-gray-600">
                        {candidate.sentimentBreakdown.neutral}
                      </p>
                    </div>
                    <div className="bg-red-50 p-2 rounded text-center transform transition-transform hover:scale-110">
                      <p className="text-xs text-gray-600">Negative</p>
                      <p className="text-lg font-bold text-red-600">
                        {candidate.sentimentBreakdown.negative}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer with live indicator */}
      <footer className="fixed bottom-4 right-4 bg-white rounded-full shadow-lg px-4 py-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-semibold">LIVE</span>
        </div>
      </footer>
    </div>
  );
}
