import { api } from "../../../utils/api";
import type {
  VotingEvent,
  Candidate,
  VoteResult,
  VoteToken,
  VoteHistory,
} from "../models/voting.model";

export const votingService = {
  getEvents() {
    return api<VotingEvent[]>("/api/events");
  },

  getCandidates(eventId: number) {
    return api<Candidate[]>(`/api/events/${eventId}/candidates`);
  },

  getResults(eventId: number) {
    return api<VoteResult[]>(`/api/events/${eventId}/results`);
  },

  getMyTokens() {
    return api<VoteToken[]>("/api/orders/my-tokens");
  },

  getMyVotes() {
    return api<VoteHistory[]>("/api/votes/my-votes");
  },

  castVote(tokenCode: string, candidateId: number) {
    return api<{ message: string }>("/api/votes", {
      method: "POST",
      body: JSON.stringify({
        tokenCode,
        candidateId,
      }),
    });
  },

  /**
   * Menggunakan N hak suara sekaligus. Backend memakai 1 kode per suara,
   * jadi kita kirim satu per satu dan berhenti jika ada yang gagal.
   */
  async castVotes(tokenCodes: string[], candidateId: number) {
    let succeeded = 0;

    for (const code of tokenCodes) {
      try {
        await api<{ message: string }>("/api/votes", {
          method: "POST",
          body: JSON.stringify({ tokenCode: code, candidateId }),
        });
        succeeded += 1;
      } catch (err) {
        return {
          succeeded,
          error: err instanceof Error ? err.message : "Vote gagal.",
        };
      }
    }

    return { succeeded, error: null as string | null };
  },
};
