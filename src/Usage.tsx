import { useState } from "react";
import { date } from "./history";
const activity = [
  12, 19, 14, 25, 31, 9, 6, 17, 26, 34, 21, 29, 12, 8, 22, 32, 28, 38, 33, 16,
  10, 26, 37, 29, 42, 36, 22, 14, 32, 39,
];
export function Usage() {
  const [days, range] = useState(30);
  const [index, focus] = useState<number | null>(null);
  const values = activity.slice(-days);
  const stamp = (i: number) => Date.now() - (days - 1 - i) * 86400000;
  const label = (i: number) =>
    new Date(stamp(i)).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    });
  return (
    <section className="usage">
      <div className="row">
        <h2>Project activity</h2>
        <select
          aria-label="Activity period"
          value={days}
          onChange={(e) => {
            range(Number(e.target.value));
            focus(null);
          }}
        >
          {[7, 14, 30].map((n) => (
            <option key={n} value={n}>
              Last {n} days
            </option>
          ))}
        </select>
      </div>
      <div className="total">
        {values.reduce((a, b) => a + b, 0)} <span>exports</span>
      </div>
      <div className="plot" onMouseLeave={() => focus(null)}>
        {[0, 15, 30, 45].map((n) => (
          <div
            key={n}
            className="rule"
            style={{ bottom: (n / 45) * 100 + "%" }}
          >
            <span>{n}</span>
          </div>
        ))}
        {values.map((v, i) => (
          <div
            key={i}
            className="bar"
            tabIndex={0}
            aria-label={date(stamp(i)) + " · " + v + " exports"}
            onFocus={() => focus(i)}
            onBlur={() => focus(null)}
            onMouseEnter={() => focus(i)}
            onClick={() => focus(i)}
          >
            <i style={{ height: (v / 45) * 100 + "%" }} />
          </div>
        ))}
        {index !== null && (
          <output
            style={{
              left:
                Math.max(23, Math.min(77, ((index + 0.5) / days) * 100)) + "%",
            }}
          >
            {label(index)} · {values[index]} exports
          </output>
        )}
      </div>
      <div className="axis">
        {[0, 0.33, 0.66, 1].map((f) => (
          <span key={f}>{label(Math.round(f * (days - 1)))}</span>
        ))}
      </div>
    </section>
  );
}
