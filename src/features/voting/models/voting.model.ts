export interface VotingEvent {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  isOpen: boolean;
  candidateCount: number;
}

export interface Candidate {
  id: number;
  eventId: number;
  name: string;
  photo: string | null;
  description: string | null;
}

export interface VoteResult {
  rank: number;
  candidateId: number;
  candidateName: string;
  photo: string | null;
  totalVotes: number;
  percentage: number;
  eventId?: number;
  eventTitle?: string;
}

export interface VoteToken {
  code: string;
  eventId: number;
  eventTitle: string;
  isUsed: boolean;
  usedAt: string | null;
}

export interface VoteHistory {
  id: number;
  eventId: number;
  eventTitle: string;
  candidateId: number;
  candidateName: string;
  candidatePhoto: string | null;
  tokenCode: string;
  createdAt: string;
}