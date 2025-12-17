import type{ Candidate } from '../types';
import { MapPin } from 'lucide-react';

interface RegionalMapProps {
  candidates?: Candidate[];
}

export default function RegionalMap({ candidates = [] }: RegionalMapProps) {
  const regions = ['North', 'South', 'East', 'West', 'Central'];

  const getRegionLeader = (region: string) => {
    let maxVotes = 0;
    let leader = '';

    candidates.forEach((c) => {
      const votes = c.votesByRegion?.[region] || 0;
      if (votes > maxVotes) {
        maxVotes = votes;
        leader = c.candidateName;
      }
    });

    return { leader, votes: maxVotes };
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <MapPin className="w-6 h-6 text-purple-600" />
        Regional Breakdown
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {regions.map((region) => {
          const { leader, votes } = getRegionLeader(region);
          return (
            <div
              key={region}
              className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-lg border-2 border-purple-200"
            >
              <h3 className="font-bold text-lg text-gray-800 mb-2">
                {region}
              </h3>
              <p className="text-sm text-gray-600 mb-1">Leading:</p>
              <p className="text-lg font-semibold text-purple-600">{leader}</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {votes.toLocaleString()}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
