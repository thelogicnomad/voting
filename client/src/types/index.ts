export interface Candidate {
  candidateId: string;
  candidateName: string;
  totalVotes: number;
  votesByRegion: Record<string, number>;
  sentimentBreakdown: {
    positive: number;
    negative: number;
    neutral: number;
  };
  trendingTopics: string[];
  lastUpdated: number;
}

export interface Vote {
  voteId: string;
  candidateId: string;
  candidateName: string;
  region: string;
  timestamp: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  tweetText: string;
}

export interface DashboardStats {
  totalVotes: number;
  activeRegions: number;
  positiveRatio: number;
  trendingCandidate: string;
}
