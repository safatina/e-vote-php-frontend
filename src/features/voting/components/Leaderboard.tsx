import type { VoteResult } from "../models/voting.model";
import ProgressBar from "./ProgressBar";

interface Props {
  results: VoteResult[];
}

export default function Leaderboard({ results }: Props) {
  if (results.length === 0) {
    return (
      <div className="home-leaderboard">
        <div className="empty-state">Belum ada suara masuk.</div>
      </div>
    );
  }

  const sortedResults = [...results].sort(
    (left, right) =>
      right.totalVotes - left.totalVotes || left.rank - right.rank
  );

  return (
    <div className="home-leaderboard">
      {sortedResults.map((item, index) => (
        <div className="lb-row lb-row-votes" key={item.candidateId}>
          <span className={`lb-rank rank-${index + 1}`}>{index + 1}</span>

          <img
            className="lb-avatar"
            src={
              item.photo ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                item.candidateName
              )}&background=492078&color=fff`
            }
            alt={item.candidateName}
          />

          <span className="lb-name" title={item.eventTitle}>
            {item.candidateName}
          </span>

          <ProgressBar percentage={item.percentage} />

          <span className="lb-pct">
            {item.totalVotes.toLocaleString("id-ID")} suara
          </span>
        </div>
      ))}
    </div>
  );
}
