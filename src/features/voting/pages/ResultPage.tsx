import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Trophy, Users } from "lucide-react";

import Leaderboard from "../components/Leaderboard";
import { votingService } from "../services/voting.service";
import type { VoteResult } from "../models/voting.model";

export default function ResultPage() {
  const { id } = useParams();
  const [results, setResults] = useState<VoteResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    votingService
      .getResults(Number(id))
      .then(setResults)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const totalVotes = results.reduce(
    (total, item) => total + item.totalVotes,
    0
  );

  return (
    <div className="page-container">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} />
        Kembali ke event
      </Link>

      <section className="page-title">
        <h1>Hasil voting</h1>
        <p>Lihat perolehan suara setiap kandidat.</p>
      </section>

      <div className="result-summary">
        <div className="summary-icon">
          <Users size={24} />
        </div>
        <div>
          <span>TOTAL SUARA MASUK</span>
          <h2>{totalVotes.toLocaleString("id-ID")}</h2>
        </div>

        <div className="summary-decoration">
          <Trophy size={65} />
        </div>
      </div>

      <section className="result-section">
        <div className="section-heading">
          <div>
            <h2>Leaderboard</h2>
            <p>Urutan berdasarkan jumlah suara terbanyak.</p>
          </div>
        </div>

        {loading && <div className="loading-state">Memuat hasil...</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && <Leaderboard results={results} />}
      </section>
    </div>
  );
}