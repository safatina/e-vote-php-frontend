import { ArrowRight, LoaderCircle } from "lucide-react";

interface Props {
  disabled: boolean;
  loading: boolean;
  onClick: () => void;
}

export default function VoteButton({
  disabled,
  loading,
  onClick,
}: Props) {
  return (
    <button
      className="primary-button vote-button"
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? (
        <>
          <LoaderCircle className="spin" size={19} />
          Memproses suara...
        </>
      ) : (
        <>
          Berikan Suara
          <ArrowRight size={20} />
        </>
      )}
    </button>
  );
}