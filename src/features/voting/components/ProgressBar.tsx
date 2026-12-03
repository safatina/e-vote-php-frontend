import { useEffect, useState } from "react";

interface Props {
  percentage: number;
}

export default function ProgressBar({ percentage }: Props) {
  const target = Math.max(0, Math.min(percentage, 100));
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setWidth(target));
    return () => window.cancelAnimationFrame(frame);
  }, [target]);

  return (
    <div className="lb-track">
      <div
        className="lb-fill"
        style={{
          width: `${width}%`,
          minWidth: width > 0 ? "6px" : 0,
        }}
      />
    </div>
  );
}
