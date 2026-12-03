import { useEffect, useState } from "react";

import { votingService } from "../services/voting.service";
import type { VoteResult, VotingEvent } from "../models/voting.model";

const REFRESH_INTERVAL_MS = 15_000;

export function useCurrentLeaderboard() {
  const [events, setEvents] = useState<VotingEvent[]>([]);
  const [leaderboard, setLeaderboard] = useState<VoteResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let timeoutId: number | undefined;

    async function refreshLeaderboard() {
      try {
        const eventList = await votingService.getEvents();
        const openEvents = eventList.filter((event) => event.isOpen);
        const targetEvents =
          openEvents.length > 0 ? openEvents : eventList.slice(0, 1);
        const boards = await Promise.all(
          targetEvents.map(async (event) => ({
            event,
            results: await votingService.getResults(event.id),
          }))
        );

        if (!active) return;

        const allResults = boards.flatMap(({ event, results }, eventOrder) =>
          results.map((result) => ({
            ...result,
            eventId: event.id,
            eventTitle: event.title,
            eventOrder,
          }))
        );
        const totalVotes = allResults.reduce(
          (total, result) => total + result.totalVotes,
          0
        );
        const topResults = allResults
          .sort(
            (left, right) =>
              right.totalVotes - left.totalVotes ||
              left.eventOrder - right.eventOrder ||
              left.rank - right.rank
          )
          .slice(0, 5)
          .map((result, index) => ({
            rank: index + 1,
            candidateId: result.candidateId,
            candidateName: result.candidateName,
            photo: result.photo,
            totalVotes: result.totalVotes,
            percentage: Math.round((result.totalVotes / totalVotes) * 1000) / 10,
            eventId: result.eventId,
            eventTitle: result.eventTitle,
          }));

        setEvents(eventList);
        setLeaderboard(topResults);
        setError("");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat leaderboard."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
          timeoutId = window.setTimeout(
            refreshLeaderboard,
            REFRESH_INTERVAL_MS
          );
        }
      }
    }

    void refreshLeaderboard();

    return () => {
      active = false;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  return {
    events,
    leaderboard,
    loading,
    error,
  };
}
