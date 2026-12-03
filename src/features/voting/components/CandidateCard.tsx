import { Check, UserRound } from "lucide-react";
import type { Candidate, VoteResult } from "../models/voting.model";
import ProgressBar from "./ProgressBar";

interface Props {
  candidate: Candidate;
  result?: VoteResult;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export default function CandidateCard({
  candidate,
  result,
  selected,
  disabled,
  onSelect,
}: Props) {
  const percentage = result?.percentage ?? 0;
  const totalVotes = result?.totalVotes ?? 0;

  return (
    <button
      type="button"
      className={`candidate-card ${selected ? "selected" : ""}`}
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
    >
      <div className="candidate-photo">
        {candidate.photo ? (
          <img src={candidate.photo} alt={candidate.name} />
        ) : (
          <UserRound size={48} />
        )}

        <span className={`candidate-radio ${selected ? "on" : ""}`}>
          {selected && <Check size={14} strokeWidth={3} />}
        </span>
      </div>

      <div className="candidate-info">
        <h3>{candidate.name}</h3>

        <div className="candidate-stat">
          <ProgressBar percentage={percentage} />
          <strong>{totalVotes.toLocaleString("id-ID")} suara</strong>
        </div>

        <span className="candidate-votes">
          {percentage}% dari total suara
        </span>
      </div>
    </button>
  );
}
