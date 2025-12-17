import type{ Candidate } from '../types';
import { TrendingUp, MapPin, Heart } from 'lucide-react';

interface CandidateCardProps {
  candidate: Candidate;
  totalVotes: number;
  rank: number;
}

export default function CandidateCard({
  candidate,
  totalVotes,
  rank,
}: CandidateCardProps) {
  const percentage =
    totalVotes > 0 ? (candidate.totalVotes / totalVotes) * 100 : 0;
  const sentiment = candidate.sentimentBreakdown;
  const positiveRatio =
    sentiment.positive /
    (sentiment.positive + sentiment.negative + sentiment.neutral || 1);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition-all hover:scale-105">
      {/* Rank Badge */}
      <div className="flex items-center justify-between mb-4">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-sm font-bold">
          #{rank}
        </div>
        <div className="flex items-center gap-2 text-green-600">
          <Heart className="w-4 h-4" />
          <span className="text-sm font-medium">
            {(positiveRatio * 100).toFixed(0)}% positive
          </span>
        </div>
      </div>

      {/* Candidate Name */}
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        {candidate.candidateName}
      </h3>

      {/* Vote Count */}
      <div className="text-4xl font-extrabold text-purple-600 mb-4">
        {candidate.totalVotes.toLocaleString()}
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-3 mb-4 overflow-hidden">
        <div
          className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Percentage */}
      <p className="text-xl font-semibold text-gray-700 mb-4">
        {percentage.toFixed(1)}%
      </p>

      {/* Sentiment Breakdown */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-green-50 p-2 rounded text-center">
          <p className="text-xs text-gray-600">Positive</p>
          <p className="text-lg font-bold text-green-600">
            {sentiment.positive}
          </p>
        </div>
        <div className="bg-gray-50 p-2 rounded text-center">
          <p className="text-xs text-gray-600">Neutral</p>
          <p className="text-lg font-bold text-gray-600">{sentiment.neutral}</p>
        </div>
        <div className="bg-red-50 p-2 rounded text-center">
          <p className="text-xs text-gray-600">Negative</p>
          <p className="text-lg font-bold text-red-600">{sentiment.negative}</p>
        </div>
      </div>

      {/* Regional Breakdown */}
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
        <MapPin className="w-4 h-4" />
        <span>Top region: {getTopRegion(candidate.votesByRegion)}</span>
      </div>

      {/* Trending Topics */}
      {candidate.trendingTopics?.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <TrendingUp className="w-4 h-4 text-blue-500" />
          {candidate.trendingTopics.slice(0, 3).map((topic, idx) => (
            <span
              key={idx}
              className="bg-blue-50 text-blue-600 px-2 py-1 rounded-full text-xs font-medium"
            >
              {topic}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function getTopRegion(votesByRegion: Record<string, number>): string {
  if (!votesByRegion) return 'N/A';
  const entries = Object.entries(votesByRegion);
  if (entries.length === 0) return 'N/A';
  return entries.reduce((a, b) => (a[1] > b[1] ? a : b))[0];
}
